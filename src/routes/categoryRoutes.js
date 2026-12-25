const express = require("express");

const router = express.Router();

const {
    createCategory,
    getCategories
} = require("../controllers/categoryController");

const protect = require("../middleware/authMiddleware");

const adminOnly = require("../middleware/adminMiddleware");

router.get("/", getCategories);

router.post("/", protect, adminOnly, createCategory);

module.exports = router;