const prisma = require("../config/database");
const { z } = require("zod");
const slugify = require("../utils/slugify");

// Validation
const variantSchema = z.object({
    productId: z.number().int().positive(),
    size: z.string().trim().min(1).max(20).toUpperCase(),
    color: z.string().trim().min(2).max(50).toUpperCase(),
    stock: z.number().int().min(0).max(1000000)
});

// Automatic SKU generation
const generateSKU = (productId, color, size) => {
    const cleanColor = slugify(color).toUpperCase();
    const cleanSize = slugify(size).toUpperCase();

    if (!cleanColor || !cleanSize) {
        return null;
    }

    return `TCM-${productId}-${cleanColor}-${cleanSize}`;
};

// Stock status
const getStockStatus = (stock) => {
    if (stock === 0) {
        return "OUT_OF_STOCK";
    }

    if (stock <= 5) {
        return "LOW_STOCK";
    }

    return "IN_STOCK";
};

// Add product variant
exports.addVariant = async (req, res, next) => {
    try {
        const result = variantSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid variant details"
            });
        }

        const {
            productId,
            size,
            color,
            stock
        } = result.data;

        const product = await prisma.product.findFirst({
            where: {
                id: productId,
                deletedAt: null
            }
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const sku = generateSKU(
            productId,
            color,
            size
        );

        if (!sku) {
            return res.status(400).json({
                success: false,
                message: "Invalid size or colour"
            });
        }

        const variant = await prisma.productVariant.create({
            data: {
                productId,
                size,
                color,
                stock,
                sku
            }
        });

        return res.status(201).json({
            success: true,
            message: "Variant added successfully",
            variant,
            stockStatus: getStockStatus(stock)
        });

    } catch (error) {

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Variant or SKU already exists"
            });
        }

        next(error);
    }
};

// View inventory
exports.getInventory = async (req, res, next) => {
    try {
        const variants = await prisma.productVariant.findMany({
            where: {
                isActive: true,
                product: {
                    deletedAt: null
                }
            },

            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        price: true
                    }
                }
            },

            orderBy: {
                productId: "asc"
            }
        });

        const inventory = variants.map(item => ({
            ...item,
            stockStatus: getStockStatus(item.stock)
        }));

        const totalStock = variants.reduce(
            (sum, item) => sum + item.stock,
            0
        );

        return res.json({
            success: true,
            totalVariants: inventory.length,
            totalStock,
            inventory
        });

    } catch (error) {
        next(error);
    }
};

// Update stock
exports.updateStock = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        const result = z.object({
            stock: z.number().int().min(0).max(1000000)
        }).safeParse(req.body);

        if (
            !result.success ||
            !Number.isSafeInteger(id) ||
            id <= 0 ||
            id > 2147483647
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid stock or variant ID"
            });
        }

        const variant = await prisma.productVariant.update({
            where: {
                id,
                isActive: true
            },

            data: {
                stock: result.data.stock
            }
        });

        return res.json({
            success: true,
            message: "Stock updated successfully",
            variant,
            stockStatus: getStockStatus(variant.stock)
        });

    } catch (error) {
        next(error);
    }
};

// Low stock products
exports.getLowStock = async (req, res, next) => {
    try {
        const variants = await prisma.productVariant.findMany({
            where: {
                stock: {
                    gt: 0,
                    lte: 5
                },

                isActive: true,

                product: {
                    deletedAt: null
                }
            },

            include: {
                product: {
                    select: {
                        name: true
                    }
                }
            },

            orderBy: {
                stock: "asc"
            }
        });

        return res.json({
            success: true,
            count: variants.length,
            variants
        });

    } catch (error) {
        next(error);
    }
};

// Out of stock products
exports.getOutOfStock = async (req, res, next) => {
    try {
        const variants = await prisma.productVariant.findMany({
            where: {
                stock: 0,
                isActive: true,

                product: {
                    deletedAt: null
                }
            },

            include: {
                product: {
                    select: {
                        name: true
                    }
                }
            }
        });

        return res.json({
            success: true,
            count: variants.length,
            variants
        });

    } catch (error) {
        next(error);
    }
};
