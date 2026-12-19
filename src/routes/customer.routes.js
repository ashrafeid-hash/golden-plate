const express = require('express');
const { createCustomer, getAllCustomers, getCustomerById, searchCustomerByPhone, updateCustomerById, deleteCustomerById } = require('../controllers/customer.controller');
const router = express.Router();
const authMiddleware = require('../middlewares/auth.middleware');
const validateObjectId = require('../middlewares/objectId.middleware');


router.post("/", authMiddleware,createCustomer );

router.get("/", authMiddleware, getAllCustomers );

router.get("/:id", authMiddleware, validateObjectId("id"), getCustomerById );

router.get("/search/:phone", authMiddleware, searchCustomerByPhone);

router.put('/:id', authMiddleware, validateObjectId("id"), updateCustomerById );

router.delete('/:id', authMiddleware, validateObjectId("id"), deleteCustomerById);

module.exports = router;