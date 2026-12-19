
const { body } = require("express-validator");

const validateOrder = [
    // Customer name
    body("customerName")
        .trim()
        .notEmpty()
        .withMessage("Customer name is required")
        .isLength({ min: 2, max: 100 })
        .withMessage("Customer name must be between 2 and 100 characters"),

    // Customer phone
    body("customerPhone")
        .trim()
        .notEmpty()
        .withMessage("Customer phone is required")
        .isLength({ min: 7, max: 20 })
        .withMessage("Invalid phone number length")
        .matches(/^[+0-9][0-9\s-]*$/)
        .withMessage("Phone must contain valid phone characters"),

    // Customer email
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Invalid email address")
        .isLength({ max: 254 })
        .withMessage("Email is too long"),

    // Delivery city
    body("city")
        .trim()
        .notEmpty()
        .withMessage("City is required")
        .isLength({ min: 2, max: 100 })
        .withMessage("City must be between 2 and 100 characters"),

    // Delivery address
    body("address")
        .trim()
        .notEmpty()
        .withMessage("Address is required")
        .isLength({ max: 300 })
        .withMessage("Address is too long"),

    // Items array
    body("items")
        .isArray({ min: 1, max: 50 })
        .withMessage("Order must contain between 1 and 50 items"),

    // Product ID in each item
    body("items.*.productId")
        .notEmpty()
        .withMessage("Product ID is required")
        .isMongoId()
        .withMessage("Invalid product ID"),

    // Product size
    body("items.*.size")
        .trim()
        .notEmpty()
        .withMessage("Product size is required")
        .isLength({ max: 50 })
        .withMessage("Product size is too long"),

    // Quantity
    body("items.*.quantity")
        .isInt({ min: 1, max: 100 })
        .withMessage("Quantity must be an integer between 1 and 100"),

    // Optional notes
    body("notes")
        .optional()
        .isString()
        .withMessage("Notes must be a string")
        .isLength({ max: 500 })
        .withMessage("Notes must not exceed 500 characters"),

    // Payment method
    body("paymentMethod")
        .optional()
        .isIn(["Cash", "Card"])
        .withMessage("Payment method must be Cash or Card")
];

module.exports = validateOrder;
