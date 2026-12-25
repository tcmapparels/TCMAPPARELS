const prisma = require("../config/database");
const { Prisma } = require("@prisma/client");
const { randomUUID } = require("crypto");
const { z } = require("zod");

// Validate checkout details
const checkoutSchema = z.object({
  addressId: z.number().int().positive().max(2147483647),
  paymentMethod: z.enum(["COD", "ONLINE"]).default("COD"),
  customerNotes: z.string().trim().max(500).optional(),
}).strict();

// Custom error handling
const orderError = (status, message) => {
  const error = new Error(message);
  error.orderStatus = status;
  throw error;
};

// Validate order ID
const getOrderId = (value) => {
  const id = Number(value);

  if (
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    id > 2147483647
  ) {
    orderError(400, "Invalid order ID");
  }

  return id;
};

// Common authenticated handler
const orderHandler = (action) => {
  return async (req, res, next) => {
    try {
      const userId = Number(req.user?.id);

      if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      await action(req, res, userId);

    } catch (error) {
      if (error.orderStatus) {
        return res.status(error.orderStatus).json({
          success: false,
          message: error.message,
        });
      }

      if (error.code === "P2034") {
        return res.status(409).json({
          success: false,
          message: "Concurrent update. Please retry.",
        });
      }

      next(error);
    }
  };
};

// Generate unique order number
const generateOrderNumber = () => {
  const date = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");

  const unique = randomUUID()
    .replace(/-/g, "")
    .toUpperCase();

  return `TCM-${date}-${unique}`;
};

// Order details
const orderInclude = {
  items: true,
  address: true,

  statusHistory: {
    orderBy: [
      { createdAt: "asc" },
      { id: "asc" },
    ],
  },

  payments: {
    select: {
      id: true,
      method: true,
      amount: true,
      status: true,
      currency: true,
      paidAt: true,
    },
  },
};

// =====================================
// 1. PLACE ORDER
// =====================================

const placeOrder = orderHandler(
  async (req, res, userId) => {
    const validation = checkoutSchema.safeParse(
      req.body
    );

    if (!validation.success) {
      orderError(400, "Invalid checkout details");
    }

    const {
      addressId,
      paymentMethod,
      customerNotes,
    } = validation.data;
    if (
  paymentMethod === "ONLINE" &&
  !require("./testPayments").enabled
) {
  orderError(
    503,
    "Online payment is currently unavailable"
  );
}
    const key = req.get("Idempotency-Key");

    if (!key || !/^[a-zA-Z0-9_-]{8,100}$/.test(key)) {
      orderError(400, "Valid Idempotency-Key required");
    }

    const result = await prisma.$transaction(
      async (tx) => {
        // Lock customer during checkout
        const users = await tx.$queryRaw`
          SELECT id FROM "User"
          WHERE id = ${userId}
          FOR UPDATE
        `;

        if (!users.length) {
          orderError(401, "User not found");
        }

        // Prevent duplicate orders
        const existingOrder = await tx.order.findUnique({
          where: {
            userId_idempotencyKey: {
              userId,
              idempotencyKey: key,
            },
          },
          include: orderInclude,
        });

        if (existingOrder) {
          if (existingOrder.paymentMethod !== paymentMethod) {
            orderError(409, "Checkout key already used with another payment method");
          }

          return {
            order: existingOrder,
            duplicate: true,
          };
        }

        // Validate customer address
        const address = await tx.address.findFirst({
          where: {
            id: addressId,
            userId,
          },
        });

        if (!address) {
          orderError(404, "Delivery address not found");
        }

        // Retrieve shopping cart
        const cart = await tx.cartItem.findMany({
          where: {
            userId,
          },

          orderBy: {
            variantId: "asc",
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
        });

        if (!cart.length) {
          orderError(400, "Your cart is empty");
        }

        let subtotal = new Prisma.Decimal(0);
        let sellingTotal = new Prisma.Decimal(0);
        let totalQuantity = 0;

        const orderItems = [];

        for (const item of cart) {
          const variant = item.variant;
          const product = variant.product;

          if (
            !variant.isActive ||
            product.status !== "PUBLISHED" ||
            product.deletedAt ||
            !product.category.isActive
          ) {
            orderError(
              409,
              `${product.name} is unavailable`
            );
          }

          if (item.quantity <= 0) {
            orderError(400, "Invalid cart quantity");
          }

          // Atomic stock deduction
          const stockUpdate =
            await tx.productVariant.updateMany({
              where: {
                id: variant.id,
                isActive: true,
                stock: {
                  gte: item.quantity,
                },
              },

              data: {
                stock: {
                  decrement: item.quantity,
                },
              },
            });

          if (stockUpdate.count !== 1) {
            orderError(
              409,
              `Insufficient stock for ${product.name} (${variant.size})`
            );
          }

          const originalPrice = product.price;

          const sellingPrice =
            product.salePrice ?? product.price;

          const originalTotal =
            originalPrice.mul(item.quantity);

          const lineTotal =
            sellingPrice.mul(item.quantity);

          const discount =
            originalTotal.minus(lineTotal);

          subtotal = subtotal.add(originalTotal);

          sellingTotal = sellingTotal.add(lineTotal);

          totalQuantity += item.quantity;

          orderItems.push({
            variantId: variant.id,
            productName: product.name,
            productSlug: product.slug,
            sku: variant.sku,
            size: variant.size,
            color: variant.color,
            imageUrl: product.images[0]?.imageUrl || null,
            quantity: item.quantity,
            originalPrice,
            sellingPrice,
            discount,
            lineTotal,
          });
        }

        // Development checkout charges
        const shippingFee = new Prisma.Decimal(0);
        const taxAmount = new Prisma.Decimal(0);

        const discount = subtotal.minus(sellingTotal);

        const totalAmount = sellingTotal
          .add(shippingFee)
          .add(taxAmount);

        // Create order
        const order = await tx.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            idempotencyKey: key,
            userId,

            status: "PENDING",
            paymentMethod,
            paymentStatus: "PENDING",

            subtotal,
            discount,
            shippingFee,
            taxAmount,
            totalAmount,
            totalQuantity,

            currency: "INR",
            customerNotes,

            items: {
              create: orderItems,
            },

            // Save permanent delivery address
            address: {
              create: {
                fullName: address.fullName,
                phone: address.phone,
                alternatePhone: address.alternatePhone,
                addressLine1: address.addressLine1,
                addressLine2: address.addressLine2,
                landmark: address.landmark,
                city: address.city,
                district: address.district,
                state: address.state,
                postalCode: address.postalCode,
                country: address.country,
                type: address.type,
              },
            },

            statusHistory: {
              create: {
                status: "PENDING",
                notes: "Order placed successfully",
                changedBy: userId,
              },
            },

            payments: {
              create: {
                method: paymentMethod,
                gateway: paymentMethod === "ONLINE" ? "RAZORPAY_TEST" : null,
                status: "PENDING",
                amount: totalAmount,
                currency: "INR",
              },
            },
          },

          include: orderInclude,
        });

        // Clear shopping cart after success
        await tx.cartItem.deleteMany({
          where: {
            userId,
          },
        });

        return {
          order,
          duplicate: false,
        };
      },
      {
        maxWait: 5000,
        timeout: 15000,
      }
    );

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "Order already placed"
        : "Order placed successfully",
      duplicate: result.duplicate,
      order: result.order,
    });
  }
);

// =====================================
// 2. CUSTOMER ORDER HISTORY
// =====================================

const getMyOrders = orderHandler(
  async (req, res, userId) => {
    const orders = await prisma.order.findMany({
      where: {
        userId,
      },

      include: {
        items: true,
      },

      orderBy: {
        createdAt: "desc",
      },

      take: 50,
    });

    return res.json({
      success: true,
      count: orders.length,
      orders,
    });
  }
);

// =====================================
// 3. GET INDIVIDUAL ORDER
// =====================================

const getOrderById = orderHandler(
  async (req, res, userId) => {
    const id = getOrderId(req.params.id);

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId,
      },
      include: orderInclude,
    });

    if (!order) {
      orderError(404, "Order not found");
    }

    return res.json({
      success: true,
      order,
    });
  }
);

// =====================================
// 4. CANCEL ORDER AND RESTORE STOCK
// =====================================

const cancelOrder = orderHandler(
  async (req, res, userId) => {
    const id = getOrderId(req.params.id);

    const reason = req.body?.reason;

    if (
      typeof reason !== "string" ||
      reason.trim().length < 3 ||
      reason.length > 500
    ) {
      orderError(400, "Enter a valid cancellation reason");
    }

    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findFirst({
        where: {
          id,
          userId,
        },

        include: {
          items: {
            orderBy: {
              variantId: "asc",
            },
          },
        },
      });

      if (!existing) {
        orderError(404, "Order not found");
      }

      const updated = await tx.order.updateMany({
        where: {
          id,
          userId,
          status: {
            in: ["PENDING", "CONFIRMED"],
          },
          paymentMethod: "COD",
          paymentStatus: "PENDING",
          stockRestored: false,
        },

        data: {
          status: "CANCELLED",
          paymentStatus: "CANCELLED",
          cancellationReason: reason.trim(),
          cancelledAt: new Date(),
          stockRestored: true,
        },
      });

      if (updated.count !== 1) {
        orderError(409, "Order cannot be cancelled");
      }

      // Restore inventory
      for (const item of existing.items) {
        if (!item.variantId) {
          orderError(
            409,
            "Variant missing. Contact support."
          );
        }

        await tx.productVariant.update({
          where: {
            id: item.variantId,
          },

          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      await tx.payment.updateMany({
        where: {
          orderId: id,
          status: "PENDING",
        },

        data: {
          status: "CANCELLED",
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status: "CANCELLED",
          notes: reason.trim(),
          changedBy: userId,
        },
      });

      return tx.order.findUnique({
        where: { id },
        include: orderInclude,
      });
    });

    return res.json({
      success: true,
      message: "Order cancelled and stock restored",
      order,
    });
  }
);

// =====================================
// 5. ADMIN GET ALL ORDERS
// =====================================

const getAllOrders = orderHandler(
  async (req, res) => {
    const orders = await prisma.order.findMany({
      include: {
        items: true,

        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },

      take: 100,
    });

    return res.json({
      success: true,
      count: orders.length,
      orders,
    });
  }
);

// =====================================
// 6. ADMIN UPDATE ORDER STATUS
// =====================================

const updateOrderStatus = orderHandler(
  async (req, res, userId) => {
    const id = getOrderId(req.params.id);

    const { status, trackingNumber, courierName } =
      req.body || {};

    const transitions = {
      PENDING: "CONFIRMED",
      CONFIRMED: "PROCESSING",
      PROCESSING: "SHIPPED",
      SHIPPED: "OUT_FOR_DELIVERY",
      OUT_FOR_DELIVERY: "DELIVERED",
    };

    if (
      typeof status !== "string" ||
      !Object.values(transitions).includes(status)
    ) {
      orderError(400, "Invalid order status");
    }

    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id },
      });

      if (!existing) {
        orderError(404, "Order not found");
      }

      if (existing.paymentMethod === "ONLINE" && existing.paymentStatus !== "PAID") {
        orderError(409, "Online payment required before updating order status");
      }

      if (transitions[existing.status] !== status) {
        orderError(409, "Invalid order status transition");
      }

      const data = { status };

      if (status === "CONFIRMED") {
        data.confirmedAt = new Date();
      }

      if (status === "SHIPPED") {
        if (
          typeof trackingNumber !== "string" ||
          !trackingNumber.trim() ||
          trackingNumber.length > 100 ||
          typeof courierName !== "string" ||
          !courierName.trim() ||
          courierName.length > 100
        ) {
          orderError(
            400,
            "Tracking number and courier name required"
          );
        }

        data.shippedAt = new Date();
        data.trackingNumber = trackingNumber.trim();
        data.courierName = courierName.trim();
      }

      if (status === "DELIVERED") {
        data.deliveredAt = new Date();

        if (existing.paymentMethod === "COD") {
          if (req.body.paymentCollected !== true) {
            orderError(
              400,
              "Confirm COD payment collection"
            );
          }

          data.paymentStatus = "PAID";
        }
      }

      const result = await tx.order.updateMany({
        where: {
          id,
          status: existing.status,
        },
        data,
      });

      if (result.count !== 1) {
        orderError(409, "Order status changed. Retry.");
      }

      if (
        status === "DELIVERED" &&
        existing.paymentMethod === "COD"
      ) {
        const payment = await tx.payment.updateMany({
          where: {
            orderId: id,
            method: "COD",
            status: "PENDING",
          },

          data: {
            status: "PAID",
            paidAt: new Date(),
          },
        });

        if (payment.count !== 1) {
          orderError(409, "Payment verification failed");
        }
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status,
          notes: `Order status updated to ${status}`,
          changedBy: userId,
        },
      });

      return tx.order.findUnique({
        where: { id },
        include: orderInclude,
      });
    });

    return res.json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  }
);

// =====================================
// 7. TRACK ORDER
// =====================================

const trackOrder = orderHandler(
  async (req, res, userId) => {
    const id = getOrderId(req.params.id);

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId,
      },

      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        trackingNumber: true,
        courierName: true,
        createdAt: true,
        confirmedAt: true,
        shippedAt: true,
        deliveredAt: true,
        cancelledAt: true,

        statusHistory: {
          orderBy: [
            { createdAt: "asc" },
            { id: "asc" },
          ],

          select: {
            status: true,
            notes: true,
            createdAt: true,
          },
        },
      },
    });

    if (!order) {
      orderError(404, "Order not found");
    }

    return res.json({
      success: true,
      order,
    });
  }
);

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  trackOrder,
};