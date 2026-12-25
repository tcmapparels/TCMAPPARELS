const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  setDefaultAddress,
  getDefaultAddress,
  deleteAddress,
} = require("../controllers/addressController");

// Authentication required
router.use(protect);

// Add address
router.post("/", addAddress);

// Get all addresses
router.get("/", getAddresses);

// Get default address
router.get("/default", getDefaultAddress);

// Get individual address
router.get("/:id", getAddressById);

// Update address
router.patch("/:id", updateAddress);

// Set default address
router.patch("/:id/default", setDefaultAddress);

// Delete address
router.delete("/:id", deleteAddress);

module.exports = router;