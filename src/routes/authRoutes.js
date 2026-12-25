const express = require("express");

const router = express.Router();

const {
    register,
    login
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

router.post("/register", register);

router.post("/login", login);

router.get("/profile", protect, (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
});

router.get("/admin", protect, adminOnly, (req, res) => {
    res.json({
        success: true,
        message: "Welcome Admin"
    });
});

module.exports = router;