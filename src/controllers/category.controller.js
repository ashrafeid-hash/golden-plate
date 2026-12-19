const Category = require("../models/Category");




// POST /api/Category
const createCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Valid category name is required (max 100 characters)"
            });
        }

        if (
            description !== undefined &&
            (typeof description !== "string" || description.trim().length > 500)
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Description must be a string (max 500 characters)"
            });
        }

        const category = await Category.create({
            name: name.trim(),
            description: description?.trim() || ""
        });

        res.status(201).json({
            isSuccess: true,
            data: category,
            message: "Category created successfully"
        });
    } catch (error) {
        next(error);
    }
};
//get all category

const getCategories = async (req, res, next) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 }).lean();

        res.status(200).json({
            isSuccess: true,
            count: categories.length,
            data: categories,
            message: "Categories fetched successfully"
        });
    } catch (error) {
        next(error);
    }

};


// GET /api/Category/:id
const getCategoryById = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                isSuccess: false,
                message: "Category not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            data: category,
            message: "Category fetched successfully"
        });
    } catch (error) {
        next(error);
    }
};





// PUT /api/Category/:id
const updateCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Valid category name is required (max 100 characters)"
            });
        }

        if (
            description !== undefined &&
            (typeof description !== "string" || description.trim().length > 500)
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Description must be a string (max 500 characters)"
            });
        }

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            {
                name: name.trim(),
                description: description?.trim() || ""
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!category) {
            return res.status(404).json({
                isSuccess: false,
                message: "Category not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            data: category,
            message: "Category updated successfully"
        });
    } catch (error) {
        next(error);
    }
};


// DELETE /api/Category/:id
const deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);

        if (!category) {
            return res.status(404).json({
                isSuccess: false,
                message: "Category not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            message: "Category deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};