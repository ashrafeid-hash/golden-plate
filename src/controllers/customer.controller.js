const Customer = require('../models/Customer');

// Create a new customer

const createCustomer = async (req, res, next) => {
    try {
        const { name, phone } = req.body;

        // Validate required fields
        if (
            typeof name !== 'string' ||
            typeof phone !== 'string' ||
            !name.trim() ||
            !phone.trim()
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: 'Name and phone are required'
            });
        }

        // Check if customer already exists
        const existingCustomer = await Customer.findOne({
            phone: phone.trim()
        });

        if (existingCustomer) {
            return res.status(200).json({
                isSuccess: true,
                message: 'Customer already exists',
                data: existingCustomer
            });
        }

        // Create new customer
        const customer = await Customer.create({
            name: name.trim(),
            phone: phone.trim()
        });

        return res.status(201).json({
            isSuccess: true,
            message: 'Customer created successfully',
            data: customer
        });

    } catch (error) {
        next(error);
    }
};


// Get all customers

const getAllCustomers = async (req, res, next) => {
    try {
        let {
            page = 1,
            limit = 10,
            search,
            sort = "newest"
        } = req.query;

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

        const filter = {};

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
                    phone: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                }
            ];
        }

        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            nameAsc: { name: 1 },
            nameDesc: { name: -1 }
        };

        if (typeof sort !== "string" || !sortOptions[sort]) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid sort option"
            });
        }

        const skip = (page - 1) * limit;

        const [customers, totalCustomers] = await Promise.all([
            Customer.find(filter)
                .sort(sortOptions[sort])
                .skip(skip)
                .limit(limit)
                .lean(),

            Customer.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(totalCustomers / limit);

        return res.status(200).json({
            isSuccess: true,
            data: customers,
            pagination: {
                currentPage: page,
                limit,
                totalCustomers,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        });

    } catch (error) {
        next(error);
    }
};


// Get a customer by ID
const getCustomerById = async (req, res, next) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.status(200).json({
            isSuccess: true,
            message: 'Customer retrieved successfully',
            data: customer
        });
    } catch (error) {
        next(error);
    }
};

// search customers by  phonenumber
const searchCustomerByPhone = async (req, res, next) => {
    try {
        const { phone } = req.params;
        if (typeof phone !== "string" || !phone.trim() || phone.trim().length > 20) {
            return res.status(400).json({ error: 'Phone number is required' });
        };
        const customer = await Customer.findOne({ phone: phone.trim() });
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.status(200).json({
            isSuccess: true,
            message: 'Customer retrieved successfully',
            data: customer
        });
    } catch (error) {
        next(error);
    }
};

// Update a customer by ID
const updateCustomerById = async (req, res, next) => {
    try {
        const { name, phone } = req.body;
        if (
            typeof name !== "string" ||
            typeof phone !== "string" ||
            !name.trim() ||
            !phone.trim()
        ) {
            return res.status(400).json({ error: 'Name and phone are required' });
        }
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            { name: name.trim(), phone: phone.trim() },
            { new: true, runValidators: true }
        );
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.status(200).json({
            isSuccess: true,
            message: 'Customer updated successfully',
            data: customer
        });
    } catch (error) {
        next(error);
    }
};

// Delete a customer by ID
const deleteCustomerById = async (req, res, next) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.status(200).json({
            isSuccess: true,
            message: 'Customer deleted successfully',
            data: customer
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createCustomer,
    getAllCustomers,
    getCustomerById,
    searchCustomerByPhone,
    updateCustomerById,
    deleteCustomerById
};
