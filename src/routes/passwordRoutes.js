const express = require("express");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

const {
    forgotPassword,
    resetPassword
} = require("../controllers/passwordController");

const forgotLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many recovery requests. Try again later."
    }
});

const resetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many reset attempts. Try again later."
    }
});

router.post(
    "/forgot-password",
    forgotLimiter,
    forgotPassword
);

router.post(
    "/reset-password",
    resetLimiter,
    resetPassword
);

module.exports = router;