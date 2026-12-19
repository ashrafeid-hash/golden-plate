const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },

        customerName: {
            type: String,
            required: true,
            trim: true
        },

        customerPhone: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        numberOfGuests: {
            type: Number,
            required: true,
            min: 1
        },

        dateOnly: {
            type: String,
            required: true
        },

        timeOnly: {
            type: String,
            required: true
        },

        notes: {
            type: String,
            default: "",
            trim: true
        },

        latitude: {
            type: Number
        },

        longitude: {
            type: Number
        },

        status: {
            type: String,
            enum: ["Pending", "Confirmed", "Cancelled"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Reservation", reservationSchema);