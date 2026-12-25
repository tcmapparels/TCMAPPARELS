const express = require("express");

const router = express.Router();

const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    restoreProduct,
    getAdminProducts
} = require("../controllers/productController");

const protect = require("../middleware/authMiddleware");

const adminOnly = require("../middleware/adminMiddleware");

// Public routes
router.get("/", getProducts);

// Admin routes
router.get(
    "/admin/all",
    protect,
    adminOnly,
    getAdminProducts
);

router.post(
    "/",
    protect,
    adminOnly,
    createProduct
);

router.put(
    "/:id",
    protect,
    adminOnly,
    updateProduct
);

router.delete(
    "/:id",
    protect,
    adminOnly,
    deleteProduct
);

router.patch(
    "/:id/restore",
    protect,
    adminOnly,
    restoreProduct
);

// Individual product
router.get("/:id", getProductById);

module.exports = router;