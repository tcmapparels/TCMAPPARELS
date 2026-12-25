const express = require("express");

const router = express.Router();

const {
    addVariant,
    getInventory,
    updateStock,
    getLowStock,
    getOutOfStock
} = require("../controllers/inventoryController");

const protect = require("../middleware/authMiddleware");

const adminOnly = require("../middleware/adminMiddleware");

// Protect all inventory routes
router.use(protect, adminOnly);

// Add variant
router.post("/variants", addVariant);

// Get inventory
router.get("/", getInventory);

// Low stock
router.get("/low-stock", getLowStock);

// Out of stock
router.get("/out-of-stock", getOutOfStock);

// Update stock
router.patch("/:id", updateStock);

module.exports = router;