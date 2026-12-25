const prisma = require("../config/database");
const { Prisma } = require("@prisma/client");

// Validate positive integer IDs and quantities
const validNumber = (value) => {
  return (
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= 2147483647
  );
};

// Handle cart requests
const cartHandler = (action) => {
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
      if (error.cartStatus) {
        return res.status(error.cartStatus).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  };
};

// Cart validation errors
const cartError = (status, message) => {
  const error = new Error(message);
  error.cartStatus = status;
  throw error;
};

// Check product availability
const checkVariant = async (tx, variantId) => {
  const variant = await tx.productVariant.findFirst({
    where: {
      id: variantId,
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
    cartError(404, "Product variant unavailable");
  }

  return variant;
};

// Serialize cart changes for the same customer
const cartTransaction = async (userId, action) => {
  return prisma.$transaction(async (tx) => {
    const users = await tx.$queryRaw`
      SELECT id FROM "User"
      WHERE id = ${userId}
      FOR UPDATE
    `;

    if (!users.length) {
      cartError(401, "User not found");
    }

    return action(tx);
  });
};

// =====================================
// 1. ADD ITEM TO CART
// =====================================

const addToCart = cartHandler(async (req, res, userId) => {
  const { variantId, quantity = 1 } = req.body || {};

  if (!validNumber(variantId) || !validNumber(quantity)) {
    cartError(400, "Invalid variant ID or quantity");
  }

  const item = await cartTransaction(userId, async (tx) => {
    const variant = await checkVariant(tx, variantId);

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
      cartError(
        400,
        `Only ${variant.stock} units available`
      );
    }

    return tx.cartItem.upsert({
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
  });

  return res.status(200).json({
    success: true,
    message: "Product added to cart successfully",
    item,
  });
});

// =====================================
// 2. GET CUSTOMER CART
// =====================================

const getCart = cartHandler(async (req, res, userId) => {
  const cartItems = await prisma.cartItem.findMany({
    where: {
      userId,
    },

    include: {
      variant: {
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
            },
          },
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  let subtotal = new Prisma.Decimal(0);
  let totalAmount = new Prisma.Decimal(0);
  let totalQuantity = 0;

  const items = cartItems.map((item) => {
    const variant = item.variant;
    const product = variant.product;

    const originalPrice = product.price;

    const sellingPrice =
      product.salePrice ?? product.price;

    const lineTotal = sellingPrice.mul(item.quantity);

    const available =
      variant.isActive &&
      product.status === "PUBLISHED" &&
      product.deletedAt === null &&
      product.category.isActive &&
      variant.stock >= item.quantity;

    if (available) {
      subtotal = subtotal.add(
        originalPrice.mul(item.quantity)
      );

      totalAmount = totalAmount.add(lineTotal);
    }

    totalQuantity += item.quantity;

    return {
      cartItemId: item.id,
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      slug: product.slug,
      brand: product.brand,
      image: product.images[0]?.imageUrl || null,
      size: variant.size,
      color: variant.color,
      sku: variant.sku,
      quantity: item.quantity,
      availableStock: variant.stock,
      available,
      originalPrice: originalPrice.toFixed(2),
      sellingPrice: sellingPrice.toFixed(2),
      lineTotal: lineTotal.toFixed(2),
    };
  });

  const discount = subtotal.minus(totalAmount);

  return res.status(200).json({
    success: true,
    totalItems: items.length,
    totalQuantity,
    items,
    summary: {
      currency: "INR",
      subtotal: subtotal.toFixed(2),
      discount: discount.toFixed(2),
      totalAmount: totalAmount.toFixed(2),
    },
    canCheckout:
      items.length > 0 &&
      items.every((item) => item.available),
  });
});

// =====================================
// 3. UPDATE CART QUANTITY
// =====================================

const updateCartItem = cartHandler(
  async (req, res, userId) => {
    const id = Number(req.params.id);
    const { quantity } = req.body || {};

    if (!validNumber(id) || !validNumber(quantity)) {
      cartError(400, "Invalid cart item ID or quantity");
    }

    const updatedItem = await cartTransaction(
      userId,
      async (tx) => {
        const item = await tx.cartItem.findFirst({
          where: {
            id,
            userId,
          },
        });

        if (!item) {
          cartError(404, "Cart item not found");
        }

        const variant = await checkVariant(
          tx,
          item.variantId
        );

        if (quantity > variant.stock) {
          cartError(
            400,
            `Only ${variant.stock} units available`
          );
        }

        return tx.cartItem.update({
          where: {
            id,
            userId,
          },
          data: {
            quantity,
          },
        });
      }
    );

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",
      item: updatedItem,
    });
  }
);

// =====================================
// 4. REMOVE CART ITEM
// =====================================

const removeCartItem = cartHandler(
  async (req, res, userId) => {
    const id = Number(req.params.id);

    if (!validNumber(id)) {
      cartError(400, "Invalid cart item ID");
    }

    const result = await cartTransaction(
      userId,
      async (tx) => {
        return tx.cartItem.deleteMany({
          where: {
            id,
            userId,
          },
        });
      }
    );

    if (result.count === 0) {
      cartError(404, "Cart item not found");
    }

    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
    });
  }
);

// =====================================
// 5. CLEAR SHOPPING CART
// =====================================

const clearCart = cartHandler(
  async (req, res, userId) => {
    const result = await cartTransaction(
      userId,
      async (tx) => {
        return tx.cartItem.deleteMany({
          where: {
            userId,
          },
        });
      }
    );

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      removedItems: result.count,
    });
  }
);

module.exports = {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};