
const Review = require("../models/Review");
const Product = require("../models/Product");
const {findOrCreateCustomer} = require("../services/customer.services");

// Get all reviews - Admin only
const getReviews = async (req, res, next) => {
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

        const [reviews, totalReviews] = await Promise.all([
            Review.find()
                .populate("productId", "name itemImage")
                .populate("customerId", "name phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Review.countDocuments()
        ]);

        const totalPages = Math.ceil(totalReviews / limit);

        return res.status(200).json({
            isSuccess: true,
            count: reviews.length,
            data: reviews,
            pagination: {
                currentPage: page,
                limit,
                totalReviews,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get reviews for a specific product - Public
const getProductReviews = async (req, res, next) => {
    try {
        const { productId } = req.params;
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

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                isSuccess: false,
                message: "Product not found"
            });
        }

        const skip = (page - 1) * limit;
        const filter = { productId };

        const [reviews, totalReviews] = await Promise.all([
            Review.find(filter)
                .select("-customerPhone")
                .populate("customerId", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Review.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(totalReviews / limit);

        return res.status(200).json({
            isSuccess: true,
            count: reviews.length,
            data: reviews,
            pagination: {
                currentPage: page,
                limit,
                totalReviews,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        });
    } catch (error) {
        next(error);
    }
};

// Create review - Public
const createReview = async (req, res, next) => {
    try {
        const {
            rating,
            comment,
            productId,
            customerName,
            customerPhone
        } = req.body;

        // Check required fields
        if (
            rating === undefined ||
            !comment ||
            !productId ||
            !customerName ||
            !customerPhone
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "All fields are required"
            });
        }

        // Validate rating
        if (
            !Number.isInteger(Number(rating)) ||
            Number(rating) < 1 ||
            Number(rating) > 5
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Rating must be an integer between 1 and 5"
            });
        }

        if (
            typeof comment !== "string" ||
            !comment.trim() ||
            comment.trim().length > 1000 ||
            typeof customerName !== "string" ||
            !customerName.trim() ||
            customerName.trim().length > 100 ||
            typeof customerPhone !== "string" ||
            !customerPhone.trim() ||
            customerPhone.trim().length > 20
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid review or customer information"
            });
        }

        // Check product
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                isSuccess: false,
                message: "Product not found"
            });
        }

        // Find existing customer or create new one
        const customer = await findOrCreateCustomer(
            customerName,
            customerPhone
        );

        // Create review (use submitted name/phone to avoid disclosing existing customer names)
        const review = await Review.create({
            rating: Number(rating),
            comment: comment.trim(),
            productId,
            customerId: customer._id,
            customerPhone: customerPhone.trim(),
            customerName: customerName.trim()
        });

        return res.status(201).json({
            isSuccess: true,
            message: "Review created successfully",
            data: review
        });

    } catch (error) {
        next(error);
    }
};

// Delete review - Admin only
const deleteReview = async (req, res, next) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);

        if (!review) {
            return res.status(404).json({
                isSuccess: false,
                message: "Review not found"
            });
        }

        return res.status(200).json({
            isSuccess: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getReviews,
    getProductReviews,
    createReview,
    deleteReview
};
