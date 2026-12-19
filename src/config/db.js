const mongoose = require("mongoose");

mongoose.set("sanitizeFilter", true);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGOOS_URI);
        console.log("connect mongoose successfully")
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        if (process.env.NODE_ENV === "production") {
            process.exit(1);
        }
    }
};

module.exports = connectDB;