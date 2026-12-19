const Customer = require("../models/Customer");


const findOrCreateCustomer = async (name, phone) => {
    if (
        typeof name !== "string" ||
        typeof phone !== "string" ||
        !name.trim() ||
        !phone.trim()
    ) {
        throw new Error("Invalid customer name or phone");
    }

    const normalizedName = name.trim();
    const normalizedPhone = phone.trim();

    let customer = await Customer.findOne({ phone: normalizedPhone });
    if (customer) {
        return customer;
    }

    try {
        customer = await Customer.create({
            name: normalizedName,
            phone: normalizedPhone
        });
        return customer;
    } catch (error) {
        // Handle concurrent creation race for unique phone index
        if (error.code === 11000) {
            customer = await Customer.findOne({ phone: normalizedPhone });
            if (customer) {
                return customer;
            }
        }
        throw error;
    }
};

module.exports = {
    findOrCreateCustomer
};