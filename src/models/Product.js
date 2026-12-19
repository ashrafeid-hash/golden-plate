const mongoose = require("mongoose");


const priceSchema = new mongoose.Schema(
    {
        price: {
            type: Number,
            required: true,
            min: 0
        },

        size: {
            type: String,
            trim: true
        }
    },
    {
        _id: false
    }
);


const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        itemImage: {
            type: String,
            default: ""
        },

        discount: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        priceList: {
            type: [priceSchema],
            required: true
        },

        ingredients: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productSchema);