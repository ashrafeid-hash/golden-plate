const { rateLimit } = require("express-rate-limit");

const createLimiter = (windowMs, max, message) =>
    rateLimit({
        windowMs,
        max,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: {
            isSuccess: false,
            message
        }
    });

const apiLimiter = createLimiter(
    15 * 60 * 1000,
    300,
    "Too many requests, please try again later"
);

const loginLimiter = createLimiter(
    15 * 60 * 1000,
    10,
    "Too many login attempts, please try again after 15 minutes"
);

const publicWriteLimiter = createLimiter(
    15 * 60 * 1000,
    20,
    "Too many submissions, please try again later"
);

const paymentLimiter = createLimiter(
    15 * 60 * 1000,
    15,
    "Too many payment requests, please try again later"
);

module.exports = {
    apiLimiter,
    loginLimiter,
    publicWriteLimiter,
    paymentLimiter
};
