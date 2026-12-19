
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        currency: {
            type: String,
            default: "EGP",
            uppercase: true
        },

        paymentMethod: {
            type: String,
            enum: ["Cash", "Card"],
            required: true
        },

        paymentProvider: {
            type: String,
            enum: ["Paymob", "Cash"],
            required: true
        },

        status: {
            type: String,
            enum: ["Pending", "Paid", "Failed", "Refunded"],
            default: "Pending"
        },

        providerReference: {
            type: String,
            default: null
        },

        paymobOrderId: {
            type: String,
            default: null
        },

        transactionId: {
            type: String,
            default: null
        },

        paidAt: {
            type: Date,
            default: null
        },

        failureReason: {
            type: String,
            default: null
        },

        requiresRefundReview: {
            type: Boolean,
            default: false
        },

        checkoutUrl: {
            type: String,
            default: null,
            select: false
        }
    },
    {
        timestamps: true
    }
);

// منع وجود أكثر من Payment Pending لنفس الطلب
paymentSchema.index(
    { orderId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "Pending"
        },
        name: "one_pending_payment_per_order"
    }
);

// منع ربط نفس رقم عملية Paymob بأكثر من سجل دفع
paymentSchema.index(
    { transactionId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            transactionId: { $type: "string" }
        },
        name: "unique_paymob_transaction_id"
    }
);

// منع ربط نفس رقم طلب Paymob بأكثر من سجل دفع
paymentSchema.index(
    { paymobOrderId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            paymobOrderId: { $type: "string" }
        },
        name: "unique_paymob_order_id"
    }
);



module.exports = mongoose.model("Payment", paymentSchema);
