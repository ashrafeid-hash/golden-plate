const errorMiddleware = (err, req, res, next) => {
    if (err.type === "entity.too.large") {
        return res.status(413).json({
            isSuccess: false,
            message: "Request payload too large"
        });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            isSuccess: false,
            message: "Invalid JSON payload"
        });
    }

    if (err.statusCode === 403) {
        return res.status(403).json({
            isSuccess: false,
            message: "Origin not allowed"
        });
    }

    console.error(err);

    res.status(500).json({
        isSuccess: false,
        message: "Internal Server Error"
    });
};

module.exports = errorMiddleware;