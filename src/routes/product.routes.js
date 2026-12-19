const express = require('express');
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const validateObjectId = require("../middlewares/objectId.middleware");
const {createProduct, getAllProducts, getProductById, getProductsByCategory, updateProduct, deleteProduct} = require('../controllers/product.contoller');

const validate = require("../middlewares/Validate.middleware");
const validateProduct = require("../validators/product.validator");
router.post('/', authMiddleware, validateProduct, validate, createProduct);
router.get('/', getAllProducts);
router.put('/:id', authMiddleware, validateObjectId("id"), validateProduct, validate, updateProduct);
router.get('/category/:id', validateObjectId("id"), getProductsByCategory);
router.get('/:id', validateObjectId("id"), getProductById);
router.delete('/:id', authMiddleware, validateObjectId("id"), deleteProduct);


module.exports = router;