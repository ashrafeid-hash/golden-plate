const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const validateObjectId = require("../middlewares/objectId.middleware");

const {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
} = require("../controllers/category.controller");

const router = express.Router();


// GET /api/Category
router.get("/", getCategories);


// GET /api/Category/:id
router.get("/:id", validateObjectId("id"), getCategoryById);


// POST /api/Category

router.post("/", authMiddleware, createCategory);


// PUT /api/Category/:id
router.put("/:id", authMiddleware, validateObjectId("id"), updateCategory);


// DELETE /api/Category/:id
router.delete("/:id", authMiddleware, validateObjectId("id"), deleteCategory);


module.exports = router;