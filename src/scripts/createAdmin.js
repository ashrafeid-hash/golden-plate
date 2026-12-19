
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const Admin = require("../models/Admin");

const createAdmin = async () => {
    try {
        const mongoUri = process.env.MONGOOS_URI;
        const username = process.env.ADMIN_USERNAME?.trim();
        const password = process.env.ADMIN_PASSWORD;

        if (!mongoUri || !username || !password) {
            console.error(
                "Missing required env vars: MONGOOS_URI, ADMIN_USERNAME, or ADMIN_PASSWORD"
            );
            process.exit(1);
        }

        if (password.length < 12) {
            console.error(
                "ADMIN_PASSWORD must be at least 12 characters long"
            );
            process.exit(1);
        }

        await mongoose.connect(mongoUri);
        console.log("Connected to MongoDB");

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ username });
        if (existingAdmin) {
            console.log("Admin user already exists");
            process.exit(0);
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create the admin user
        const admin = await Admin.create({
            username,
            password: hashedPassword
        });
        console.log("Admin user created successfully");
        process.exit(0);
    }catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1);
    }
};

createAdmin();