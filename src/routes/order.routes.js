
const express = require("express");

const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder
} = require("../controllers/order.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const validateObjectId = require("../middlewares/objectId.middleware");

const { body } = require("express-validator");
const router = express.Router();
const validate = require("../middlewares/Validate.middleware");

const validateOrder = require("../validators/order.validator");
const { publicWriteLimiter } = require("../middlewares/rateLimit.middleware");

const validateOrderStatus = [
    body("status")
        .isString()
        .isIn(["Pending", "Confirmed", "Preparing", "Ready", "Delivered", "Cancelled"])
        .withMessage("Invalid order status")
];

// Public
router.post("/", publicWriteLimiter, validateOrder, validate, createOrder);

// Admin only
router.get("/", authMiddleware, getOrders);
router.get("/:id", authMiddleware, validateObjectId("id"), getOrderById);
router.patch("/:id/status", authMiddleware, validateObjectId("id"), validateOrderStatus, validate, updateOrderStatus);
router.delete("/:id", authMiddleware, validateObjectId("id"), deleteOrder);

module.exports = router;
