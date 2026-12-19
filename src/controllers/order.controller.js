
const mongoose = require("mongoose");
const crypto = require("crypto");

const Order = require("../models/Order");
const Product = require("../models/Product");
const {findOrCreateCustomer} = require("../services/customer.services");

// Create new order - Public

const createOrder = async (req, res, next) => {
    try {
        const {
            customerName,
            customerPhone,
            email,
            city,
            address,
            items,
            notes
        } = req.body;

        const paymentMethod = req.body.paymentMethod || "Cash";

        // 1. Validate customer information
        if (
            typeof customerName !== "string" ||
            typeof customerPhone !== "string" ||
            typeof email !== "string" ||
            typeof city !== "string" ||
            typeof address !== "string" ||
            !customerName.trim() ||
            !customerPhone.trim() ||
            !email.trim() ||
            !city.trim() ||
            !address.trim()
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid customer information"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid email address"
            });
        }

        // 2. Validate order items
        if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
            return res.status(400).json({
                isSuccess: false,
                message: "Order must contain between 1 and 50 items"
            });
        }

        // 3. Validate payment method
        if (!["Cash", "Card"].includes(paymentMethod)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Payment method must be Cash or Card"
            });
        }

        // 4. Calculate prices from database
        let subtotal = 0;
        let discountAmount = 0;

        const orderItems = [];

        for (const item of items) {

            const { productId, size, quantity } = item;

            if (
                !mongoose.Types.ObjectId.isValid(productId) ||
                typeof size !== "string" ||
                !size.trim() ||
                size.trim().length > 50 ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 100
            ) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Invalid product, size or quantity"
                });
            }

            const product = await Product.findById(productId);

            if (!product) {
                return res.status(404).json({
                    isSuccess: false,
                    message: `Product not found: ${productId}`
                });
            }

            const selectedPrice = product.priceList.find(
                price => price.size === size.trim()
            );

            if (!selectedPrice) {
                return res.status(400).json({
                    isSuccess: false,
                    message: `Size ${size} is not available for ${product.name}`
                });
            }

            const unitPrice = selectedPrice.price;
            const discountPercent = product.discount || 0;

            const originalTotal = unitPrice * quantity;

            const discountedUnitPrice =
                unitPrice * (1 - discountPercent / 100);

            const totalPrice = Number(
                (discountedUnitPrice * quantity).toFixed(2)
            );

            subtotal += originalTotal;
            discountAmount += originalTotal - totalPrice;

            orderItems.push({
                productId: product._id,
                productName: product.name,
                itemImage: product.itemImage,
                size: selectedPrice.size,
                quantity,
                unitPrice,
                discountPercent,
                totalPrice
            });
        }

        // 5. Calculate delivery fee
        const deliveryFee = Number(process.env.DELIVERY_FEE || 0);

        if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
            return res.status(500).json({
                isSuccess: false,
                message: "Invalid delivery fee configuration"
            });
        }

        subtotal = Number(subtotal.toFixed(2));
        discountAmount = Number(discountAmount.toFixed(2));

        const totalAmount = Number(
            (subtotal - discountAmount + deliveryFee).toFixed(2)
        );

        // 6. Find or create customer
        const customer = await findOrCreateCustomer(
            customerName.trim(),
            customerPhone.trim()
        );

        if (!customer) {
            return res.status(500).json({
                isSuccess: false,
                message: "Unable to process customer information"
            });
        }

        // Generate a unique guest access token per order
        const guestAccessToken = crypto
            .randomBytes(32)
            .toString("hex");

        const guestAccessTokenHash = crypto
            .createHash("sha256")
            .update(guestAccessToken)
            .digest("hex");

        // 7. Create order (use submitted name/phone to avoid disclosing existing customer names)
        const order = await Order.create({
            customerId: customer._id,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            email: email.trim(),
            city: city.trim(),
            address: address.trim(),

            items: orderItems,

            subtotal,
            discountAmount,
            deliveryFee,
            totalAmount,

            notes: typeof notes === "string" ? notes.trim().slice(0, 500) : "",

            paymentMethod,

            // Payment information
            paymentStatus: "Unpaid",
            paymentId: null,
            paidAt: null,

            guestAccessTokenHash,

            // Order information
            status: "Pending"
        });
        const safeOrder = order.toObject();

        delete safeOrder.guestAccessTokenHash;

        return res.status(201).json({
            isSuccess: true,
            message: "Order created successfully",
            data: { order: safeOrder, guestAccessToken }
        });

    } catch (error) {
        next(error);
    }
};


// Get all orders - Admin only
const getOrders = async (req, res, next) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid page or limit"
            });
        }

        const skip = (page - 1) * limit;

        const [orders, totalOrders] = await Promise.all([
            Order.find()
                .populate("customerId", "name phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Order.countDocuments()
        ]);

        const totalPages = Math.ceil(totalOrders / limit);

        return res.status(200).json({
            isSuccess: true,
            count: orders.length,
            data: orders,
            pagination: {
                currentPage: page,
                limit,
                totalOrders,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        });
    } catch (error) {
        next(error);
    }
};


// Get order by ID - Admin only
const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("customerId", "name phone");

        if (!order) {
            return res.status(404).json({
                isSuccess: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            isSuccess: true,
            data: order
        });
    } catch (error) {
        next(error);
    }
};


// Update order status - Admin only
const updateOrderStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Preparing",
            "Ready",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid order status"
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { returnDocument: "after", runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                isSuccess: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            isSuccess: true,
            message: "Order status updated successfully",
            data: order
        });
    } catch (error) {
        next(error);
    }
};


// Delete order - Admin only
const deleteOrder = async (req, res, next) => {
    try {
        const order = await Order.findByIdAndDelete(req.params.id);

        if (!order) {
            return res.status(404).json({
                isSuccess: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            isSuccess: true,
            message: "Order deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder
};
