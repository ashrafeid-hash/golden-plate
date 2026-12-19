const Product = require('../models/Product');
const Category = require('../models/Category');
const mongoose = require('mongoose');


// CREATE PRODUCT
const createProduct = async (req, res, next) => {
    try {
        const {
            name,
            description,
            itemImage,
            discount,
            categoryId,
            priceList,
            ingredients
        } = req.body;


        // التحقق من البيانات الأساسية
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                isSuccess: false,
                message: "Product name is required"
            });
        }

        if (description !== undefined && typeof description !== "string") {
            return res.status(400).json({
                isSuccess: false,
                message: "Description must be a string"
            });
        }

        if (ingredients !== undefined && typeof ingredients !== "string") {
            return res.status(400).json({
                isSuccess: false,
                message: "Ingredients must be a string"
            });
        }

        if (!categoryId) {
            return res.status(400).json({
                isSuccess: false,
                message: "Category is required"
            });
        }

        if (!priceList || !Array.isArray(priceList) || priceList.length === 0) {
            return res.status(400).json({
                isSuccess: false,
                message: "Price list is required"
            });
        }


        // التأكد أن Category موجودة
        const category = await Category.findById(categoryId);

        if (!category) {
            return res.status(404).json({
                isSuccess: false,
                message: "Category not found"
            });
        }


        // إنشاء Product
        const product = await Product.create({
            name: name.trim(),
            description: description?.trim() || "",
            itemImage: itemImage || "",
            discount: discount || 0,
            categoryId,
            priceList,
            ingredients: ingredients?.trim() || ""
        });


        // إرجاع المنتج مع الـ Category
        const createdProduct = await Product.findById(product._id)
            .populate("categoryId", "name description");


        res.status(201).json({
            isSuccess: true,
            data: createdProduct,
            message: "Product created successfully"
        });

    } catch (error) {
        next(error);
    }
};

// GET ALL PRODUCTS

const getAllProducts = async (req, res, next) => {
    try {
        let {
            page = 1,
            limit = 10,
            search,
            categoryId,
            minPrice,
            maxPrice,
            discountOnly,
            sort = "newest"
        } = req.query;

        // 1. Validate pagination
        page = Number(page);
        limit = Number(limit);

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

        // 2. Build filter
        const filter = {};

        // Search by product name or description
        if (typeof search === "string" && search.trim()) {
            if (search.trim().length > 100) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Search query is too long"
                });
            }

            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                {
                    name: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                }
            ];
        }

        // Filter by category
        if (categoryId) {
            if (!mongoose.Types.ObjectId.isValid(categoryId)) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Invalid category ID"
                });
            }

            filter.categoryId = categoryId;
        }

        // 3. Validate price filters
        let priceFilter = {};

        if (minPrice !== undefined) {
            minPrice = Number(minPrice);

            if (!Number.isFinite(minPrice) || minPrice < 0) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Invalid minimum price"
                });
            }

            priceFilter.$gte = minPrice;
        }

        if (maxPrice !== undefined) {
            maxPrice = Number(maxPrice);

            if (!Number.isFinite(maxPrice) || maxPrice < 0) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Invalid maximum price"
                });
            }

            priceFilter.$lte = maxPrice;
        }

        if (
            minPrice !== undefined &&
            maxPrice !== undefined &&
            minPrice > maxPrice
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Minimum price cannot exceed maximum price"
            });
        }

        if (Object.keys(priceFilter).length > 0) {
            filter.priceList = {
                $elemMatch: {
                    price: priceFilter
                }
            };
        }

        // 4. Filter discounted products
        if (discountOnly !== undefined) {
            if (!["true", "false"].includes(discountOnly)) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "discountOnly must be true or false"
                });
            }

            if (discountOnly === "true") {
                filter.discount = { $gt: 0 };
            }
        }

        // 5. Sorting
        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            nameAsc: { name: 1 },
            nameDesc: { name: -1 },
            discountHigh: { discount: -1 }
        };

        if (typeof sort !== "string" || !sortOptions[sort]) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid sort option"
            });
        }

        // 6. Pagination
        const skip = (page - 1) * limit;

        // 7. Get products and total count
        const [products, totalProducts] = await Promise.all([
            Product.find(filter)
                .populate("categoryId", "name")
                .sort(sortOptions[sort])
                .skip(skip)
                .limit(limit)
                .lean(),

            Product.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(totalProducts / limit);

        // 8. Response
        return res.status(200).json({
            isSuccess: true,
            data: products,
            pagination: {
                currentPage: page,
                limit,
                totalProducts,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        });

    } catch (error) {
        next(error);
    }
};

// GET PRODUCT BY ID
const getProductById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id)
            .populate("categoryId", "name description");

        if (!product) {
            return res.status(404).json({
                isSuccess: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            data: product,
            message: "Product retrieved successfully"
        });
    } catch (error) {
        next(error);
    }
};


// GET PRODUCTS BY CATEGORY
const getProductsByCategory = async (req, res, next) => {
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
        const filter = { categoryId: req.params.id };

        const [products, totalProducts] = await Promise.all([
            Product.find(filter)
                .populate("categoryId", "name description")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Product.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(totalProducts / limit);

        res.status(200).json({
            isSuccess: true,
            data: products,
            pagination: {
                currentPage: page,
                limit,
                totalProducts,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            },
            message: "Products fetched successfully"
        });

    } catch (error) {
        next(error);
    }
};

// put PRODUCT
// UPDATE PRODUCT
const updateProduct = async (req, res, next) => {
    try {
        const {
            name,
            description,
            itemImage,
            discount,
            categoryId,
            priceList,
            ingredients
        } = req.body;

        // التحقق من البيانات الأساسية
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                isSuccess: false,
                message: "Product name is required"
            });
        }

        if (description !== undefined && typeof description !== "string") {
            return res.status(400).json({
                isSuccess: false,
                message: "Description must be a string"
            });
        }

        if (ingredients !== undefined && typeof ingredients !== "string") {
            return res.status(400).json({
                isSuccess: false,
                message: "Ingredients must be a string"
            });
        }

        if (!categoryId) {
            return res.status(400).json({
                isSuccess: false,
                message: "Category is required"
            });
        }

        if (!priceList || !Array.isArray(priceList) || priceList.length === 0) {
            return res.status(400).json({
                isSuccess: false,
                message: "Price list is required"
            });
        }

        // التأكد أن Category موجودة
        const category = await Category.findById(categoryId);

        if (!category) {
            return res.status(404).json({
                isSuccess: false,
                message: "Category not found"
            });
        }

        // تحديث المنتج
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            {
                name: name.trim(),
                description: description?.trim() || "",
                itemImage: itemImage || "",
                discount: discount || 0,
                categoryId,
                priceList,
                ingredients: ingredients?.trim() || ""
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("categoryId", "name description");

        if (!product) {
            return res.status(404).json({
                isSuccess: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            data: product,
            message: "Product updated successfully"
        });

    } catch (error) {
        next(error);
    }
};

// DELETE PRODUCT
const deleteProduct = async (req, res, next) => {
    try {

        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                isSuccess: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    getProductsByCategory,
    updateProduct,
    deleteProduct
};