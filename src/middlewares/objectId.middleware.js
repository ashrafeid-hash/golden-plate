const mongoose = require("mongoose");

const validateObjectId = (paramName = "id") => (req, res, next) => {
    const value = req.params[paramName];

    if (typeof value !== "string" || !mongoose.Types.ObjectId.isValid(value)) {
        return res.status(400).json({
            isSuccess: false,
            message: `Invalid ${paramName} parameter`
        });
    }

    next();
};

module.exports = validateObjectId;
