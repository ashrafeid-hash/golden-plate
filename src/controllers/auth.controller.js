const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        // 1. التحقق من البيانات
        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !password
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Username and password are required"
            });
        }

        // 2. البحث عن الـ Admin
        const admin = await Admin.findOne({ username: username.trim() });

        if (!admin) {
            return res.status(401).json({
                isSuccess: false,
                message: "Invalid username or password"
            });
        }

        // 3. مقارنة كلمة المرور
        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                isSuccess: false,
                message: "Invalid username or password"
            });
        }

        // 4. إنشاء JWT
        const expiresIn = process.env.JWT_EXPIRES_IN || "1d";
        const token = jwt.sign(
            {
                id: admin._id,
                username: admin.username,
                role: "admin",
                tokenVersion: admin.tokenVersion ?? 0
            },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn
            }
        );

        // 5. إرسال التوكن
        res.status(200).json({
            isSuccess: true,
            data: {
                token,
                expiresIn,
                admin: {
                    id: admin._id,
                    username: admin.username,
                    role: "admin"
                }
            },
            message: "Login successful"
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    login
};