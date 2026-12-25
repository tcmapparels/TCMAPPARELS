const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    let statusCode = 500;
    let message = "Internal server error";

    if (err.code === "P2002") {
        statusCode = 409;
        message = "Record already exists";
    }

    else if (err.code === "P2025") {
        statusCode = 404;
        message = "Record not found";
    }

    else if (err.code === "P2003") {
        statusCode = 409;
        message = "Related record conflict";
    }

    else if (err.name === "ZodError") {
        statusCode = 400;
        message = "Invalid input data";
    }

    else if (err.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Invalid JSON format";
    }

    else if (err.type === "entity.too.large") {
        statusCode = 413;
        message = "Request size too large";
    }

    else if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Token expired";
    }

    else if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid token";
    }

    logger.error({
        method: req.method,
        path: req.path,
        statusCode,
        errorType: err.name
    }, "Request failed");

    res.status(statusCode).json({
        success: false,
        statusCode,
        message
    });
};

module.exports = errorHandler;