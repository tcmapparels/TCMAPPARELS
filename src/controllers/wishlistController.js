const prisma = require("../config/database");

// Validate IDs and quantities
const validNumber = (value) => {
  return (
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= 2147483647
  );
};

// Custom error handling
const wishlistError = (status, message) => {
  const error = new Error(message);
  error.wishlistStatus = status;
  throw error;
};

// Common authenticated handler
const wishlistHandler = (action) => {
  return async (req, res, next) => {
    try {
      const userId = Number(req.user?.id);

      if (!validNumber(userId)) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      await action(req, res, userId);

    } catch (error) {
      if (error.wishlistStatus) {
        return res.status(error.wishlistStatus).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  };
};

// 1. Add product to wishlist

const addToWishlist = wishlistHandler(
  async (req, res, userId) => {
    const { productId } = req.body || {};

    if (!validNumber(productId)) {
      wishlistError(400, "Invalid product ID");
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        status: "PUBLISHED",
        deletedAt: null,
        category: {
          isActive: true,
        },
      },
    });

    if (!product) {
      wishlistError(404, "Product unavailable");
    }

    const item = await prisma.wishlistItem.upsert({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },

      update: {},

      create: {
        userId,
        productId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Product saved to wishlist",
      item,
    });
  }
);

// 2. Get customer wishlist

const getWishlist = wishlistHandler(
  async (req, res, userId) => {
    const wishlist = await prisma.wishlistItem.findMany({
      where: {
        userId,
      },

      include: {
        product: {
          include: {
            category: true,

            images: {
              orderBy: [
                { position: "asc" },
                { id: "asc" },
              ],
              take: 1,
            },

            variants: {
              where: {
                isActive: true,
              },

              select: {
                id: true,
                size: true,
                color: true,
                stock: true,
              },
            },
          },
        },
      },

      orderBy: [
        { createdAt: "desc" },
        { id: "desc" },
      ],
    });

    const items = wishlist.map((item) => {
      const product = item.product;

      const visible =
        product.status === "PUBLISHED" &&
        product.deletedAt === null &&
        product.category.isActive;

      if (!visible) {
        return {
          wishlistItemId: item.id,
          productId: item.productId,
          available: false,
          message: "Product unavailable",
        };
      }

      const available = product.variants.some(
        (variant) => variant.stock > 0
      );

      const sellingPrice =
        product.salePrice ?? product.price;

      return {
        wishlistItemId: item.id,
        productId: product.id,
        name: product.name,
        brand: product.brand,
        slug: product.slug,
        image: product.images[0]?.imageUrl || null,
        originalPrice: product.price.toFixed(2),
        sellingPrice: sellingPrice.toFixed(2),

        discount: product.price
          .minus(sellingPrice)
          .toFixed(2),

        available,
        variants: product.variants,
        addedAt: item.createdAt,
      };
    });

    return res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  }
);

// 3. Remove product from wishlist

const removeFromWishlist = wishlistHandler(
  async (req, res, userId) => {
    const productId = Number(req.params.productId);

    if (!validNumber(productId)) {
      wishlistError(400, "Invalid product ID");
    }

    const result = await prisma.wishlistItem.deleteMany({
      where: {
        userId,
        productId,
      },
    });

    if (result.count === 0) {
      wishlistError(404, "Wishlist item not found");
    }

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
    });
  }
);

// 4. Clear entire wishlist

const clearWishlist = wishlistHandler(
  async (req, res, userId) => {
    const result = await prisma.wishlistItem.deleteMany({
      where: {
        userId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Wishlist cleared successfully",
      removedItems: result.count,
    });
  }
);

// 5. Move product from wishlist to cart

const moveToCart = wishlistHandler(
  async (req, res, userId) => {
    const productId = Number(req.params.productId);

    const {
      variantId,
      quantity = 1,
    } = req.body || {};

    if (
      !validNumber(productId) ||
      !validNumber(variantId) ||
      !validNumber(quantity)
    ) {
      wishlistError(
        400,
        "Invalid product, variant or quantity"
      );
    }

    const cartItem = await prisma.$transaction(
      async (tx) => {
        // Coordinate with existing cart transactions
        const users = await tx.$queryRaw`
          SELECT id FROM "User"
          WHERE id = ${userId}
          FOR UPDATE
        `;

        if (!users.length) {
          wishlistError(401, "User not found");
        }

        const wishlistItem =
          await tx.wishlistItem.findUnique({
            where: {
              userId_productId: {
                userId,
                productId,
              },
            },
          });

        if (!wishlistItem) {
          wishlistError(404, "Product not in wishlist");
        }

        const variant =
          await tx.productVariant.findFirst({
            where: {
              id: variantId,
              productId,
              isActive: true,

              product: {
                status: "PUBLISHED",
                deletedAt: null,

                category: {
                  isActive: true,
                },
              },
            },
          });

        if (!variant) {
          wishlistError(
            404,
            "Selected variant unavailable"
          );
        }

        const existing = await tx.cartItem.findUnique({
          where: {
            userId_variantId: {
              userId,
              variantId,
            },
          },
        });

        const totalQuantity =
          (existing?.quantity || 0) + quantity;

        if (totalQuantity > variant.stock) {
          wishlistError(
            400,
            `Only ${variant.stock} units available`
          );
        }

        const item = await tx.cartItem.upsert({
          where: {
            userId_variantId: {
              userId,
              variantId,
            },
          },

          update: {
            quantity: totalQuantity,
          },

          create: {
            userId,
            variantId,
            quantity,
          },
        });

        const removed = await tx.wishlistItem.deleteMany({
          where: {
            id: wishlistItem.id,
            userId,
          },
        });

        if (removed.count !== 1) {
          wishlistError(
            409,
            "Wishlist changed. Please try again"
          );
        }

        return item;
      }
    );

    return res.status(200).json({
      success: true,
      message: "Product moved to cart successfully",
      cartItem,
    });
  }
);

module.exports = {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  clearWishlist,
  moveToCart,
};