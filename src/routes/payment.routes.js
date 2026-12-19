
const express = require("express");

const router = express.Router();

const { createPayment } = require("../controllers/payment.controller");

const { paymobWebhook } = require("../controllers/paymentwebhook.controller");
const { paymentLimiter } = require("../middlewares/rateLimit.middleware");

// Create payment session
router.post("/create", paymentLimiter, createPayment);

// Paymob callback
router.post("/webhook", paymobWebhook);

module.exports = router;
