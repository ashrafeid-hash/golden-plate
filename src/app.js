const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

require("dotenv").config();

if (!process.env.MONGOOS_URI || !process.env.JWT_SECRET) {
    console.error("Missing required environment variables: MONGOOS_URI or JWT_SECRET");
    process.exit(1);
}

if (process.env.JWT_SECRET.length < 32) {
    if (process.env.NODE_ENV === "production") {
        console.error("JWT_SECRET must be at least 32 characters in production");
        process.exit(1);
    }
    console.warn("WARNING: JWT_SECRET is shorter than 32 characters. Rotate it before deployment.");
}

const categoryRoutes = require("./routes/category.routes");

const connectDB = require("./config/db");

const errorMiddleware = require("./middlewares/error.middleware");
const { apiLimiter } = require("./middlewares/rateLimit.middleware");

const app = express();
const PORT = process.env.PORT || 5000;

if (process.env.TRUST_PROXY === "1") {
    app.set("trust proxy", 1);
}

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow non-browser / server-to-server requests (e.g., Paymob webhook, curl)
            if (!origin) {
                return callback(null, true);
            }
            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            if (allowedOrigins.length === 0 && process.env.NODE_ENV !== "production") {
                return callback(null, true);
            }
            const err = new Error("Not allowed by CORS");
            err.statusCode = 403;
            return callback(err);
        },
        credentials: true
    })
);

app.use(express.json({ limit: "100kb" }));
app.use("/api", apiLimiter);
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const customerRoutes = require("./routes/customer.routes");
const reservationRoutes = require("./routes/reservation.routes");
const reviewRoutes = require("./routes/review.routes");
const orderRoutes = require("./routes/order.routes");
const paymentRoutes = require("./routes/payment.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
// Routes
app.use("/api/Category", categoryRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reservation", reservationRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/payment", paymentRoutes);
// Health check
app.get("/health", (req, res) => {
    res.status(200).json({ message: "Server is running" });
});

// Error Middleware
app.use(errorMiddleware);

// Connect to MongoDB
connectDB();

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});