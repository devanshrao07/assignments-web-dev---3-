const errorHandler = (err, req, res, next) => {
    let statusCode = err.status || 500;

    if (err.name === "ValidationError" || err.name === "CastError") {
        statusCode = 400;
    }

    if (err.code === 11000) {
        statusCode = 400;
    }

    res.status(statusCode).json({
        message: err.message || "Server Error"
    });
};

module.exports = errorHandler;