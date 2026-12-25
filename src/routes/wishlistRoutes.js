const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  clearWishlist,
  moveToCart,
} = require("../controllers/wishlistController");

// Require authentication
router.use(protect);

// Get wishlist
router.get("/", getWishlist);

// Add product
router.post("/add", addToWishlist);

// Move product to cart
router.post("/:productId/move-to-cart", moveToCart);

// Clear wishlist
router.delete("/clear", clearWishlist);

// Remove individual product
router.delete("/:productId", removeFromWishlist);

module.exports = router;