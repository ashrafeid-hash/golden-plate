
const { body } = require("express-validator");

const validateProduct = [
    // Product name
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Product name is required")
        .isLength({ min: 2, max: 100 })
        .withMessage("Product name must be between 2 and 100 characters"),

    // Description
    body("description")
        .optional()
        .isString()
        .withMessage("Description must be a string")
        .isLength({ max: 1000 })
        .withMessage("Description is too long"),

    // Discount
    body("discount")
        .optional()
        .isFloat({ min: 0, max: 100 })
        .withMessage("Discount must be between 0 and 100"),

    // Category ID
    body("categoryId")
        .notEmpty()
        .withMessage("Category ID is required")
        .isMongoId()
        .withMessage("Invalid category ID"),

    // Price list must be a non-empty array
    body("priceList")
        .isArray({ min: 1, max: 20 })
        .withMessage("Price list must contain between 1 and 20 items"),

    // Each size must be a string
    body("priceList.*.size")
        .trim()
        .notEmpty()
        .withMessage("Each price must have a size")
        .isLength({ max: 50 })
        .withMessage("Size name is too long"),

    // Each price must be a valid non-negative number
    body("priceList.*.price")
        .isFloat({ min: 0, max: 1000000 })
        .withMessage("Price must be a valid non-negative number"),

    // Optional image (only https URL or safe relative path)
    body("itemImage")
        .optional()
        .isString()
        .withMessage("Item image must be a string")
        .isLength({ max: 2048 })
        .withMessage("Item image URL is too long")
        .custom((value) => {
            const trimmed = value.trim();
            if (!trimmed) return true;
            if (/^\/(?!\/)/.test(trimmed)) return true;
            try {
                const parsed = new URL(trimmed);
                if (parsed.protocol === "https:") return true;
            } catch {
                // fall through to throw
            }
            throw new Error("Item image must be an HTTPS URL or relative path");
        }),

    // Optional ingredients
    body("ingredients")
        .optional()
        .isString()
        .withMessage("Ingredients must be a string")
        .isLength({ max: 1000 })
        .withMessage("Ingredients text is too long")
];

module.exports = validateProduct;
