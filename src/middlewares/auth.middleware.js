const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

const authMiddleware = async (req, res, next) => {
    try {
        // الحصول على Authorization Header
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                isSuccess: false,
                message: "Authorization token is required"
            });
        }

        // التأكد أن الشكل:
        // Bearer TOKEN
        const parts = authHeader.split(" ");

        if (parts.length !== 2 || parts[0] !== "Bearer") {
            return res.status(401).json({
                isSuccess: false,
                message: "Invalid authorization format"
            });
        }

        const token = parts[1];

        // التحقق من الـ JWT وتقييد الخوارزمية
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        // التأكد أن المستخدم Admin
        if (decoded.role !== "admin" || !mongoose.Types.ObjectId.isValid(decoded.id)) {
            return res.status(403).json({
                isSuccess: false,
                message: "Admin access required"
            });
        }

        // التحقق من وجود حساب الـ Admin وعدم إبطال التوكن
        const admin = await Admin.findById(decoded.id)
            .select("_id username tokenVersion")
            .lean();

        if (!admin) {
            return res.status(401).json({
                isSuccess: false,
                message: "Invalid or revoked token"
            });
        }

        const currentVersion = admin.tokenVersion ?? 0;
        const tokenVersion = decoded.tokenVersion ?? 0;

        if (tokenVersion !== currentVersion) {
            return res.status(401).json({
                isSuccess: false,
                message: "Token has been revoked"
            });
        }

        // حفظ بيانات الـ Admin داخل request
        req.admin = {
            id: admin._id,
            username: admin.username,
            role: "admin"
        };

        next();

    } catch (error) {

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                isSuccess: false,
                message: "Token has expired"
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                isSuccess: false,
                message: "Invalid token"
            });
        }

        next(error);
    }
};

module.exports = authMiddleware;