
const {
    createPaymentSession
} = require("../services/payment.services");

// Create payment session - Guest
const createPayment = async (req, res, next) => {
    try {
        const { orderId } = req.body;

        const guestAccessToken =
            req.headers["x-order-access-token"];

        if (!orderId) {
            return res.status(400).json({
                isSuccess: false,
                message: "Order ID is required"
            });
        }

        if (!guestAccessToken) {
            return res.status(401).json({
                isSuccess: false,
                message: "Order access token is required"
            });
        }

        const result = await createPaymentSession(
            orderId,
            guestAccessToken
        );

        return res.status(200).json({
            isSuccess: true,
            message: "Payment session created successfully",
            data: {
                paymentId: result.paymentId,
                paymentUrl: result.paymentUrl
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPayment
};
