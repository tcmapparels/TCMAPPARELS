const prisma = require("../config/database");
const { z } = require("zod");

// Address validation

const phoneSchema = z.string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Invalid Indian mobile number");

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(100),

  phone: phoneSchema,

  alternatePhone: phoneSchema.nullable().optional(),

  addressLine1: z.string().trim().min(5).max(250),

  addressLine2: z.string().trim().max(250).nullable().optional(),

  landmark: z.string().trim().max(150).nullable().optional(),

  city: z.string().trim().min(2).max(100),

  district: z.string().trim().max(100).nullable().optional(),

  state: z.string().trim().min(2).max(100),

  postalCode: z.string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Invalid PIN code"),

  country: z.literal("India").optional(),

  type: z.enum(["HOME", "WORK", "OTHER"]).optional(),

  isDefault: z.boolean().optional(),
}).strict();

const updateSchema = addressSchema.partial();

// Error handling

const addressError = (status, message) => {
  const error = new Error(message);
  error.addressStatus = status;
  throw error;
};

// Validate address ID

const getAddressId = (value) => {
  const id = Number(value);

  if (
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    id > 2147483647
  ) {
    addressError(400, "Invalid address ID");
  }

  return id;
};

// Common authenticated handler

const addressHandler = (action) => {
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
      if (error.addressStatus) {
        return res.status(error.addressStatus).json({
          success: false,
          message: error.message,
        });
      }

      if (error.code === "P2002") {
        return res.status(409).json({
          success: false,
          message: "Address conflict. Please try again",
        });
      }

      next(error);
    }
  };
};

// Validate request body

const validateAddress = (schema, body) => {
  const result = schema.safeParse(body);

  if (!result.success) {
    addressError(
      400,
      result.error.issues.map(
        issue => issue.message
      ).join(", ")
    );
  }

  return result.data;
};

// Serialize address changes for each customer

const addressTransaction = async (userId, action) => {
  return prisma.$transaction(async (tx) => {
    const users = await tx.$queryRaw`
      SELECT id FROM "User"
      WHERE id = ${userId}
      FOR UPDATE
    `;

    if (!users.length) {
      addressError(401, "User not found");
    }

    return action(tx);
  });
};

// =====================================
// 1. ADD NEW ADDRESS
// =====================================

const addAddress = addressHandler(
  async (req, res, userId) => {
    const data = validateAddress(
      addressSchema,
      req.body
    );

    const address = await addressTransaction(
      userId,
      async (tx) => {
        const existingDefault = await tx.address.findFirst({
          where: {
            userId,
            isDefault: true,
          },
        });

        const makeDefault =
          !existingDefault || data.isDefault === true;

        if (makeDefault) {
          await tx.address.updateMany({
            where: {
              userId,
              isDefault: true,
            },
            data: {
              isDefault: false,
            },
          });
        }

        return tx.address.create({
          data: {
            ...data,
            userId,
            country: "India",
            type: data.type || "HOME",
            isDefault: makeDefault,
          },
        });
      }
    );

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      address,
    });
  }
);

// =====================================
// 2. GET ALL CUSTOMER ADDRESSES
// =====================================

const getAddresses = addressHandler(
  async (req, res, userId) => {
    const addresses = await prisma.address.findMany({
      where: {
        userId,
      },

      orderBy: [
        { isDefault: "desc" },
        { createdAt: "desc" },
        { id: "desc" },
      ],
    });

    return res.status(200).json({
      success: true,
      count: addresses.length,
      addresses,
    });
  }
);

// =====================================
// 3. GET SINGLE ADDRESS
// =====================================

const getAddressById = addressHandler(
  async (req, res, userId) => {
    const id = getAddressId(req.params.id);

    const address = await prisma.address.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!address) {
      addressError(404, "Address not found");
    }

    return res.status(200).json({
      success: true,
      address,
    });
  }
);

// =====================================
// 4. UPDATE ADDRESS
// =====================================

const updateAddress = addressHandler(
  async (req, res, userId) => {
    const id = getAddressId(req.params.id);

    const data = validateAddress(
      updateSchema,
      req.body
    );

    if (Object.keys(data).length === 0) {
      addressError(400, "Provide fields to update");
    }

    const address = await addressTransaction(
      userId,
      async (tx) => {
        const existing = await tx.address.findFirst({
          where: {
            id,
            userId,
          },
        });

        if (!existing) {
          addressError(404, "Address not found");
        }

        if (existing.isDefault && data.isDefault === false) {
          addressError(
            400,
            "Select another default address first"
          );
        }

        if (data.isDefault === true) {
          await tx.address.updateMany({
            where: {
              userId,
              isDefault: true,
              id: { not: id },
            },
            data: {
              isDefault: false,
            },
          });
        }

        return tx.address.update({
          where: {
            id,
            userId,
          },
          data,
        });
      }
    );

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address,
    });
  }
);

// =====================================
// 5. SET DEFAULT ADDRESS
// =====================================

const setDefaultAddress = addressHandler(
  async (req, res, userId) => {
    const id = getAddressId(req.params.id);

    const address = await addressTransaction(
      userId,
      async (tx) => {
        const existing = await tx.address.findFirst({
          where: {
            id,
            userId,
          },
        });

        if (!existing) {
          addressError(404, "Address not found");
        }

        await tx.address.updateMany({
          where: {
            userId,
            isDefault: true,
            id: { not: id },
          },
          data: {
            isDefault: false,
          },
        });

        return tx.address.update({
          where: {
            id,
            userId,
          },
          data: {
            isDefault: true,
          },
        });
      }
    );

    return res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      address,
    });
  }
);

// =====================================
// 6. GET DEFAULT ADDRESS
// =====================================

const getDefaultAddress = addressHandler(
  async (req, res, userId) => {
    const address = await prisma.address.findFirst({
      where: {
        userId,
        isDefault: true,
      },
    });

    return res.status(200).json({
      success: true,
      address,
    });
  }
);

// =====================================
// 7. DELETE ADDRESS
// =====================================

const deleteAddress = addressHandler(
  async (req, res, userId) => {
    const id = getAddressId(req.params.id);

    await addressTransaction(
      userId,
      async (tx) => {
        const existing = await tx.address.findFirst({
          where: {
            id,
            userId,
          },
        });

        if (!existing) {
          addressError(404, "Address not found");
        }

        await tx.address.delete({
          where: {
            id,
            userId,
          },
        });

        // Choose another default address automatically

        if (existing.isDefault) {
          const nextAddress = await tx.address.findFirst({
            where: {
              userId,
            },
            orderBy: [
              { createdAt: "desc" },
              { id: "desc" },
            ],
          });

          if (nextAddress) {
            await tx.address.update({
              where: {
                id: nextAddress.id,
                userId,
              },
              data: {
                isDefault: true,
              },
            });
          }
        }
      }
    );

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  }
);

module.exports = {
  addAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  setDefaultAddress,
  getDefaultAddress,
  deleteAddress,
};