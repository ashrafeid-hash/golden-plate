
const mongoose = require("mongoose");

const Payment = require("../models/Payment");
const Order = require("../models/Order");

const verifyPaymobHmac = require("../utils/verifyPaymobHmac");

const paymobWebhook = async (req, res) => {

    // 1. Get Paymob callback data
    const obj = req.body?.obj;
    const receivedHmac = req.query.hmac;

    if (!obj || typeof obj !== "object") {
        return res.status(400).json({
            isSuccess: false,
            message: "Invalid webhook payload"
        });
    }

    // 2. Verify HMAC
    const isValid = verifyPaymobHmac(
        obj,
        receivedHmac
    );

    if (!isValid) {
        return res.status(401).json({
            isSuccess: false,
            message: "Invalid Paymob signature"
        });
    }

    // 3. Verify integration ID
    if (
        !process.env.PAYMOB_INTEGRATION_ID ||
        String(obj.integration_id) !==
        String(process.env.PAYMOB_INTEGRATION_ID)
    ) {
        return res.status(400).json({
            isSuccess: false,
            message: "Unknown payment integration"
        });
    }

    // 4. Get local payment ID
    const paymentId = obj.order?.merchant_order_id;

    if (
        typeof paymentId !== "string" ||
        !mongoose.Types.ObjectId.isValid(paymentId) ||
        !obj.order?.merchant_order_id
    ) {
        return res.status(400).json({
            isSuccess: false,
            message: "Invalid payment reference"
        });
    }

    // 5. Validate transaction ID and Paymob order ID
    if (
        obj.id === undefined ||
        obj.id === null ||
        obj.order?.id === undefined ||
        obj.order?.id === null
    ) {
        return res.status(400).json({
            isSuccess: false,
            message: "Transaction ID or Paymob order ID is missing"
        });
    }

    const transactionId = String(obj.id);
    const paymobOrderId = String(obj.order.id);

    // 6. Ignore non-terminal pending callbacks
    if (obj.pending === true) {
        return res.status(200).json({
            isSuccess: true,
            message: "Payment is still pending"
        });
    }

    const session = await mongoose.startSession();

    try {

        await session.withTransaction(async () => {

            // 7. Find payment
            const payment = await Payment.findById(paymentId)
                .session(session);

            if (!payment) {
                throw new Error("Payment record not found");
            }

            // Verify HMAC-signed Paymob order ID matches the stored payment record
            if (
                !payment.paymobOrderId ||
                payment.paymobOrderId !== paymobOrderId
            ) {
                const err = new Error("Paymob order ID mismatch");
                err.statusCode = 400;
                throw err;
            }

            // 8. Verify payment provider
            if (
                payment.paymentProvider !== "Paymob" ||
                payment.paymentMethod !== "Card"
            ) {
                throw new Error("Invalid payment provider");
            }

            // 9. Verify amount and currency
            const expectedAmount = Math.round(
                payment.amount * 100
            );

            if (
                !Number.isSafeInteger(Number(obj.amount_cents)) ||
                Number(obj.amount_cents) !== expectedAmount ||
                String(obj.currency).toUpperCase() !==
                payment.currency.toUpperCase()
            ) {
                throw new Error("Payment amount or currency mismatch");
            }

            // 10. Find related order
            const order = await Order.findById(payment.orderId)
                .session(session);

            if (!order) {
                throw new Error("Related order not found");
            }

            // 11. Determine payment result
            const paymentRefunded = obj.is_refunded === true;

            const paymentSucceeded =
                obj.success === true &&
                obj.pending === false &&
                obj.error_occured === false &&
                obj.is_voided !== true &&
                obj.is_refunded !== true &&
                obj.is_auth !== true;

            // =====================================
            // A. REFUND
            // =====================================

            // Process refund before checking Paid status
            if (paymentRefunded) {

                if (payment.status === "Refunded") {
                    return;
                }

                payment.status = "Refunded";
                payment.transactionId = transactionId;

                if (
                    order.paymentId?.toString() ===
                    payment._id.toString()
                ) {
                    order.paymentStatus = "Refunded";

                    await order.save({ session });
                }

                await payment.save({ session });

                return;
            }

            // =====================================
            // B. SUCCESSFUL PAYMENT
            // =====================================

            if (paymentSucceeded) {

                // Duplicate successful callback
                if (payment.status === "Paid") {
                    return;
                }

                payment.status = "Paid";
                payment.transactionId = transactionId;
                payment.paidAt = new Date();

                // Check whether this payment can become
                // the current payment of the order
                const canUpdateOrder =
                    order.status !== "Cancelled" &&
                    (
                        !order.paymentId ||
                        order.paymentId.toString() ===
                            payment._id.toString() ||
                        order.paymentStatus === "Failed"
                    );

                if (canUpdateOrder) {

                    order.paymentId = payment._id;
                    order.paymentStatus = "Paid";
                    order.paidAt = payment.paidAt;

                    // Do not roll back orders already in progress or delivered
                    if (order.status === "Pending") {
                        order.status = "Confirmed";
                    }

                    await order.save({ session });

                } else {

                    // Payment succeeded but the order
                    // cannot safely be marked as paid.
                    payment.requiresRefundReview = true;
                }

                await payment.save({ session });

                return;
            }

            // =====================================
            // C. FAILED PAYMENT
            // =====================================

            if (payment.status === "Paid") {
                // Never downgrade a successful payment
                return;
            }

            if (
                payment.status === "Failed" ||
                payment.status === "Refunded"
            ) {
                return;
            }

            payment.status = "Failed";
            payment.transactionId = transactionId;
            payment.failureReason =
                "Paymob reported an unsuccessful transaction";

            // Update order only if this is still
            // the current attempt or no attempt is linked.
            const canUpdateOrder =
                order.status !== "Cancelled" &&
                order.paymentStatus !== "Paid" &&
                (
                    !order.paymentId ||
                    order.paymentId.toString() ===
                        payment._id.toString()
                );

            if (canUpdateOrder) {

                order.paymentId = payment._id;
                order.paymentStatus = "Failed";

                await order.save({ session });
            }

            await payment.save({ session });

        });

        return res.status(200).json({
            isSuccess: true,
            message: "Webhook processed successfully"
        });

    } catch (error) {

        console.error(
            "Paymob Webhook Error:",
            error.message
        );

        if (error.code === 11000) {
            return res.status(200).json({
                isSuccess: true,
                message: "Duplicate callback ignored"
            });
        }

        if (error.statusCode === 400) {
            return res.status(400).json({
                isSuccess: false,
                message: "Webhook validation failed"
            });
        }

        return res.status(500).json({
            isSuccess: false,
            message: "Webhook processing failed"
        });

    } finally {

        await session.endSession();

    }
};

module.exports = {
    paymobWebhook
};
