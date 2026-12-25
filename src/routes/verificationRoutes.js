const express = require("express");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    sendOTP,
    verifyOTP
} = require("../controllers/verificationController");

const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many OTP requests. Try again later."
    }
});

router.post("/send-otp", protect, otpLimiter, sendOTP);

router.post("/resend-otp", protect, otpLimiter, sendOTP);

router.post("/verify-otp", protect, verifyOTP);

module.exports = router;