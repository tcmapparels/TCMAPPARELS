const prisma = require("../config/database");
const { cloudinary } = require("../config/cloudinary");
const { randomUUID } = require("crypto");

// Validate database IDs
const validId = (id) => {
  return Number.isSafeInteger(id) && id > 0;
};

// Upload image to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "tcmapparels/products",
        public_id: randomUUID(),
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.on("error", reject);
    stream.end(buffer);
  });
};

// Get public ID for existing images
const getPublicId = (image) => {
  if (image.publicId) {
    return image.publicId;
  }

  try {
    const url = new URL(image.imageUrl);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "res.cloudinary.com"
    ) {
      return null;
    }

    const prefix =
      `/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`;

    if (!url.pathname.startsWith(prefix)) {
      return null;
    }

    const path = url.pathname.slice(prefix.length);

    const match = path.match(
      /^(?:v\d+\/)?(tcmapparels\/products\/[a-f0-9-]{36})\.(?:jpg|jpeg|png|webp)$/i
    );

    return match ? match[1] : null;
  } catch {
    return null;
  }
};

// Remove image from Cloudinary
const removeCloudImage = async (publicId) => {
  if (!publicId) return false;

  try {
    const result = await cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: "image",
        invalidate: true,
      }
    );

    return ["ok", "not found"].includes(result.result);
  } catch {
    console.error("Cloudinary cleanup failed:", publicId);
    return false;
  }
};

// Upload multiple product images
const uploadImages = async (req, res, next) => {
  const uploaded = [];

  try {
    const productId = Number(req.params.productId);

    if (!validId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        deletedAt: null,
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (!req.files?.length) {
      return res.status(400).json({
        success: false,
        message: "Please select an image",
      });
    }

    for (const file of req.files) {
      const result = await uploadToCloudinary(file.buffer);
      uploaded.push(result);
    }

    const images = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id FROM "Product"
        WHERE id = ${productId}
        FOR UPDATE
      `;

      const lastImage = await tx.productImage.findFirst({
        where: { productId },
        orderBy: { position: "desc" },
      });

      const start = lastImage
        ? lastImage.position + 1
        : 0;

      const created = [];

      for (let i = 0; i < uploaded.length; i++) {
        const image = await tx.productImage.create({
          data: {
            productId,
            imageUrl: uploaded[i].secure_url,
            publicId: uploaded[i].public_id,
            altText: product.name,
            position: start + i,
          },
        });

        created.push(image);
      }

      return created;
    });

    uploaded.length = 0;

    return res.status(201).json({
      success: true,
      message: "Product images uploaded successfully",
      count: images.length,
      images,
    });
  } catch (error) {
    await Promise.all(
      uploaded.map((image) =>
        removeCloudImage(image.public_id)
      )
    );

    next(error);
  }
};

// Get product images
const getProductImages = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);

    if (!validId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const images = await prisma.productImage.findMany({
      where: {
        productId,
        product: {
          deletedAt: null,
          status: "PUBLISHED",
        },
      },
      orderBy: [
        { position: "asc" },
        { id: "asc" },
      ],
      select: {
        id: true,
        productId: true,
        imageUrl: true,
        altText: true,
        position: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      count: images.length,
      primaryImage: images[0] || null,
      images,
    });
  } catch (error) {
    next(error);
  }
};

// Set primary product image
const setPrimaryImage = async (req, res, next) => {
  try {
    const imageId = Number(req.params.imageId);

    if (!validId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID",
      });
    }

    const image = await prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id FROM "Product"
        WHERE id = ${image.productId}
        FOR UPDATE
      `;

      const images = await tx.productImage.findMany({
        where: { productId: image.productId },
        orderBy: [
          { position: "asc" },
          { id: "asc" },
        ],
      });

      const selected = images.find((item) => item.id === imageId);

      if (!selected) return null;

      const remaining = images.filter(
        (item) => item.id !== imageId
      );

      for (let i = 0; i < remaining.length; i++) {
        await tx.productImage.update({
          where: { id: remaining[i].id },
          data: { position: i + 1 },
        });
      }

      return tx.productImage.update({
        where: { id: imageId },
        data: {
          position: 0,
          publicId: getPublicId(selected),
        },
      });
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Image no longer exists",
      });
    }

    return res.json({
      success: true,
      message: "Primary image updated successfully",
      image: updated,
    });
  } catch (error) {
    next(error);
  }
};

// Replace an existing product image
const replaceImage = async (req, res, next) => {
  let uploaded = null;

  try {
    const imageId = Number(req.params.imageId);

    if (!validId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID",
      });
    }

    if (req.files?.length !== 1) {
      return res.status(400).json({
        success: false,
        message: "Select exactly one replacement image",
      });
    }

    const existing = await prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    const oldPublicId = getPublicId(existing);

    if (!oldPublicId) {
      return res.status(409).json({
        success: false,
        message: "Unable to identify existing Cloudinary image",
      });
    }

    uploaded = await uploadToCloudinary(
      req.files[0].buffer
    );

    const updated = await prisma.productImage.update({
      where: {
        id: imageId,
        imageUrl: existing.imageUrl,
      },
      data: {
        imageUrl: uploaded.secure_url,
        publicId: uploaded.public_id,
      },
    });

    uploaded = null;

    const removed = await removeCloudImage(oldPublicId);

    return res.json({
      success: true,
      message: "Image replaced successfully",
      cloudCleanupPending: !removed,
      image: updated,
    });
  } catch (error) {
    if (uploaded) {
      await removeCloudImage(uploaded.public_id);
    }

    next(error);
  }
};

// Delete product image
const deleteImage = async (req, res, next) => {
  try {
    const imageId = Number(req.params.imageId);

    if (!validId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID",
      });
    }

    const existing = await prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    const publicId = getPublicId(existing);

    if (!publicId) {
      return res.status(409).json({
        success: false,
        message: "Unable to identify Cloudinary image",
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id FROM "Product"
        WHERE id = ${existing.productId}
        FOR UPDATE
      `;

      await tx.productImage.delete({
        where: {
          id: imageId,
          imageUrl: existing.imageUrl,
        },
      });

      const remaining = await tx.productImage.findMany({
        where: {
          productId: existing.productId,
        },
        orderBy: [
          { position: "asc" },
          { id: "asc" },
        ],
      });

      for (let i = 0; i < remaining.length; i++) {
        await tx.productImage.update({
          where: { id: remaining[i].id },
          data: { position: i },
        });
      }
    });

    const removed = await removeCloudImage(publicId);

    return res.json({
      success: true,
      message: "Product image record deleted",
      cloudCleanupPending: !removed,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadImages,
  getProductImages,
  setPrimaryImage,
  replaceImage,
  deleteImage,
};