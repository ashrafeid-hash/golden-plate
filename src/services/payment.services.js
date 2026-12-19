
const axios = require("axios");
const crypto = require("crypto");

const Order = require("../models/Order");
const Payment = require("../models/Payment");

// 1. Verify guest access token
const verifyGuestAccess = (order, guestAccessToken) => {
    if (
        typeof guestAccessToken !== "string" ||
        !/^[a-f0-9]{64}$/i.test(guestAccessToken)
    ) {
        throw new Error("Invalid order access token");
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(guestAccessToken)
        .digest("hex");

    const storedHash = order.guestAccessTokenHash;

    if (
        typeof storedHash !== "string" ||
        !/^[a-f0-9]{64}$/i.test(storedHash)
    ) {
        throw new Error("Order access verification failed");
    }

    const tokenBuffer = Buffer.from(tokenHash, "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    if (!crypto.timingSafeEqual(tokenBuffer, storedBuffer)) {
        throw new Error("Invalid order access token");
    }

    return true;
};


// 2. Create Paymob payment session
const createPaymentSession = async (orderId, guestAccessToken) => {

    // Find order
    const order = await Order.findById(orderId)
        .select("+guestAccessTokenHash");

    if (!order) {
        throw new Error("Order not found");
    }

    // Verify guest access
    verifyGuestAccess(order, guestAccessToken);

    // Verify payment method
    if (order.paymentMethod !== "Card") {
        throw new Error("This order does not support card payment");
    }

    // Prevent duplicate successful payment
    if (order.paymentStatus === "Paid") {
        throw new Error("Order has already been paid");
    }

    // Prevent payment for cancelled order
    if (order.status === "Cancelled") {
        throw new Error("Cannot pay for cancelled order");
    }

    // Prevent retry when order has been refunded
    if (order.paymentStatus === "Refunded") {
        throw new Error("This order has already been refunded");
    }

    // Paymob configuration
    const {
        PAYMOB_SECRET_KEY,
        PAYMOB_PUBLIC_KEY,
        PAYMOB_INTEGRATION_ID,
        PAYMOB_BASE_URL,
        PAYMOB_NOTIFICATION_URL,
        PAYMOB_REDIRECTION_URL
    } = process.env;

    if (
        !PAYMOB_SECRET_KEY ||
        !PAYMOB_PUBLIC_KEY ||
        !PAYMOB_INTEGRATION_ID ||
        !PAYMOB_NOTIFICATION_URL ||
        !PAYMOB_REDIRECTION_URL
    ) {
        throw new Error("Paymob configuration is incomplete");
    }

    // Validate integration ID
    const integrationId = Number(PAYMOB_INTEGRATION_ID);

    if (
        !Number.isSafeInteger(integrationId) ||
        integrationId <= 0
    ) {
        throw new Error("Invalid Paymob integration ID");
    }

    // Base URL
    const baseUrl = (
        PAYMOB_BASE_URL || "https://accept.paymob.com"
    ).replace(/\/+$/, "");

    // Enforce HTTPS for Paymob endpoints
    const validateUrl = (value, name, requireHttps) => {
        let parsed;
        try {
            parsed = new URL(value);
        } catch {
            throw new Error(`Invalid ${name}`);
        }
        if (requireHttps && parsed.protocol !== "https:") {
            throw new Error(`${name} must use HTTPS`);
        }
        if (!["https:", "http:"].includes(parsed.protocol)) {
            throw new Error(`Invalid protocol for ${name}`);
        }
    };

    const isProd = process.env.NODE_ENV === "production";
    validateUrl(baseUrl, "PAYMOB_BASE_URL", true);
    validateUrl(PAYMOB_NOTIFICATION_URL, "PAYMOB_NOTIFICATION_URL", isProd);
    validateUrl(PAYMOB_REDIRECTION_URL, "PAYMOB_REDIRECTION_URL", isProd);

    // Validate order amount
    const amountCents = Math.round(order.totalAmount * 100);

    if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
        throw new Error("Invalid payment amount");
    }

    // Check existing pending payment
    const existingPayment = await Payment.findOne({
        orderId: order._id,
        status: "Pending"
    }).select("+checkoutUrl");

    if (existingPayment) {
        if (existingPayment.checkoutUrl) {
            return {
                paymentId: existingPayment._id,
                paymentUrl: existingPayment.checkoutUrl
            };
        }

        throw new Error(
            "Payment session is currently being created. Please try again shortly."
        );
    }

    // Create local payment record
    let payment;

    try {
        payment = await Payment.create({
            orderId: order._id,
            amount: order.totalAmount,
            currency: "EGP",
            paymentMethod: "Card",
            paymentProvider: "Paymob",
            status: "Pending"
        });
    } catch (error) {
        if (error.code === 11000) {
            throw new Error(
                "A payment attempt already exists for this order"
            );
        }

        throw error;
    }

    try {

        // Create Paymob intention
        const response = await axios.post(
            `${baseUrl}/v1/intention/`,
            {
                amount: amountCents,
                currency: "EGP",

                payment_methods: [integrationId],

                items: [
                    {
                        name: `Restaurant Order ${order._id}`,
                        amount: amountCents,
                        description: "Restaurant order payment",
                        quantity: 1
                    }
                ],

                billing_data: {
                    first_name:
                        order.customerName.trim().split(/\s+/)[0],

                    last_name:
                        order.customerName.trim()
                            .split(/\s+/)
                            .slice(1)
                            .join(" ") || "Customer",

                    phone_number: order.customerPhone,
                    street: order.address,
                    building: "NA",
                    apartment: "NA",
                    floor: "NA",
                    city: order.city,
                    country: "EG",
                    email: order.email
                },

                // Used to identify the local payment
                special_reference: payment._id.toString(),

                notification_url: PAYMOB_NOTIFICATION_URL,
                redirection_url: PAYMOB_REDIRECTION_URL
            },
            {
                headers: {
                    Authorization: `Token ${PAYMOB_SECRET_KEY}`,
                    "Content-Type": "application/json"
                },
                timeout: 20000
            }
        );

        // Read Paymob response
        const { client_secret, id, intention_order_id } = response.data || {};

        if (
            !client_secret ||
            !id ||
            intention_order_id === undefined ||
            intention_order_id === null
        ) {
            throw new Error("Invalid response from Paymob");
        }

        // Build checkout URL
        const paymentUrl =
            `${baseUrl}/unifiedcheckout/` +
            `?publicKey=${encodeURIComponent(PAYMOB_PUBLIC_KEY)}` +
            `&clientSecret=${encodeURIComponent(client_secret)}`;

        // Save Paymob session without overwriting payment status
        const updatedPayment = await Payment.findByIdAndUpdate(
            payment._id,
            {
                $set: {
                    providerReference: String(id),
                    paymobOrderId: String(intention_order_id),
                    checkoutUrl: paymentUrl
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedPayment) {
            throw new Error("Payment record not found");
        }

        // Link payment with order
        // Do not overwrite an order already updated by webhook
        const updatedOrder = await Order.findOneAndUpdate(
            {
                _id: order._id,
                paymentId: { $in: [null, payment._id] },
                paymentStatus: {
                    $in: ["Unpaid", "Pending"]
                },
                status: { $ne: "Cancelled" }
            },
            {
                $set: {
                    paymentId: payment._id,
                    paymentStatus: "Pending"
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedOrder) {

            // Check whether webhook already processed this payment
            const latestPayment = await Payment.findById(payment._id);

            const latestOrder = await Order.findById(order._id);

            const webhookAlreadyProcessed =
                latestOrder &&
                latestOrder.paymentId?.toString() === payment._id.toString() &&
                latestPayment &&
                ["Paid", "Failed", "Refunded"].includes(
                    latestPayment.status
                );

            if (!webhookAlreadyProcessed) {
                throw new Error(
                    "Order status changed while creating payment"
                );
            }
        }

        return {
            paymentId: payment._id,
            paymentUrl
        };

    } catch (error) {

        console.error(
            "Paymob Error:",
            error.response?.data || error.message
        );

        // Only mark failed when Paymob explicitly rejects the request.
        // Network errors and timeouts must remain Pending because
        // Paymob might have created the intention successfully.
        if (
            error.response &&
            error.response.status >= 400 &&
            error.response.status < 500
        ) {
            await Payment.findOneAndUpdate(
                {
                    _id: payment._id,
                    status: "Pending"
                },
                {
                    $set: {
                        status: "Failed",
                        failureReason:
                            "Paymob rejected the intention request"
                    }
                },
                {
                    runValidators: true
                }
            );
        }

        throw new Error("Unable to create payment session");
    }
};


module.exports = {
    createPaymentSession
};
