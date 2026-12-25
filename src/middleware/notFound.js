const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        statusCode: 404,
        message: "API endpoint not found",
        method: req.method,
        path: req.path
    });
};

module.exports = notFound;