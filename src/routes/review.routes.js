
const express = require("express");

const {
    getReviews,
    getProductReviews,
    createReview,
    deleteReview
} = require("../controllers/review.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const validateObjectId = require("../middlewares/objectId.middleware");
const { publicWriteLimiter } = require("../middlewares/rateLimit.middleware");

const router = express.Router();

// Public routes
router.post("/", publicWriteLimiter, createReview);
router.get("/product/:productId", validateObjectId("productId"), getProductReviews);

// Admin routes
router.get("/", authMiddleware, getReviews);
router.delete("/:id", authMiddleware, validateObjectId("id"), deleteReview);

module.exports = router;
