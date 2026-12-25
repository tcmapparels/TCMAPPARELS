const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const adminOnly = require("../middleware/adminMiddleware");

const {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  trackOrder,
} = require("../controllers/orderController");

// Authentication required
router.use(protect);

// Admin routes
router.get("/admin/all", adminOnly, getAllOrders);

router.patch(
  "/:id/status",
  adminOnly,
  updateOrderStatus
);

// Customer routes
router.post("/", placeOrder);

router.get("/", getMyOrders);

router.get("/:id/tracking", trackOrder);

router.patch("/:id/cancel", cancelOrder);

router.get("/:id", getOrderById);

module.exports = router;