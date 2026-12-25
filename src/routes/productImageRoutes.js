const express = require("express");

const router = express.Router();

const {
  uploadImages,
  getProductImages,
  setPrimaryImage,
  replaceImage,
  deleteImage,
} = require("../controllers/productImageController");

const protect = require("../middleware/authMiddleware");

const adminOnly = require("../middleware/adminMiddleware");

const {
  uploadProductImages,
} = require("../middleware/uploadMiddleware");

// Public product images
router.get(
  "/:productId",
  getProductImages
);

// Upload product images
router.post(
  "/:productId",
  protect,
  adminOnly,
  uploadProductImages,
  uploadImages
);

// Set primary image
router.patch(
  "/:imageId/primary",
  protect,
  adminOnly,
  setPrimaryImage
);

// Replace image
router.put(
  "/:imageId",
  protect,
  adminOnly,
  uploadProductImages,
  replaceImage
);

// Delete image
router.delete(
  "/:imageId",
  protect,
  adminOnly,
  deleteImage
);

module.exports = router;