const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");

// Require authentication
router.use(protect);

// Get shopping cart
router.get("/", getCart);

// Add product to cart
router.post("/add", addToCart);

// Update quantity
router.patch("/:id", updateCartItem);

// Clear entire cart
router.delete("/clear", clearCart);

// Remove individual item
router.delete("/:id", removeCartItem);

module.exports = router;