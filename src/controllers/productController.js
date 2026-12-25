const prisma = require("../config/database");
const slugify = require("../utils/slugify");
const { z } = require("zod");

// Price validation
const priceSchema = z.number()
    .positive()
    .max(9999999999.99)
    .multipleOf(0.01);

// Product validation
const productSchema = z.object({
    name: z.string().trim().min(2).max(200),

    description: z.string().trim().min(5).max(5000),

    brand: z.string()
        .trim()
        .min(1)
        .max(100)
        .default("TCM APPARELS"),

    price: priceSchema,

    salePrice: priceSchema.nullable().optional(),

    categoryId: z.number().int().positive(),

    status: z.enum([
        "DRAFT",
        "PUBLISHED",
        "ARCHIVED"
    ]).default("DRAFT"),

    isFeatured: z.boolean().default(false)
}).refine(
    data => data.salePrice == null ||
            data.salePrice <= data.price,
    {
        message: "Sale price cannot exceed original price"
    }
);

// Validate product ID
const validId = (value) => {
    const id = Number(value);

    return Number.isSafeInteger(id) &&
        id > 0 &&
        id <= 2147483647;
};

// Add product
exports.createProduct = async (req, res, next) => {
    try {
        const result = productSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid product details",
                errors: result.error.issues.map(
                    issue => issue.message
                )
            });
        }

        const data = result.data;
        const slug = slugify(data.name);

        if (!slug) {
            return res.status(400).json({
                success: false,
                message: "Invalid product name"
            });
        }

        const category = await prisma.category.findFirst({
            where: {
                id: data.categoryId,
                isActive: true
            }
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const product = await prisma.product.create({
            data: {
                ...data,
                slug
            },
            include: {
                category: true
            }
        });

        return res.status(201).json({
            success: true,
            message: "Product added successfully",
            product
        });

    } catch (error) {
        next(error);
    }
};
// Advanced product search, filtering and pagination

const { Prisma } = require("@prisma/client");

function parseCatalog(query) {
    function read(key, max = 100) {
        const value = query[key];

        if (value === undefined) {
            return undefined;
        }

        if (
            typeof value !== "string" ||
            value.length > max ||
            value.includes("\0")
        ) {
            throw new Error("Invalid " + key);
        }

        return value.trim() || undefined;
    }

    function number(key, fallback, max) {
        const value = read(key);

        if (!value) return fallback;

        if (
            !/^[1-9]\d*$/.test(value) ||
            Number(value) > max
        ) {
            throw new Error(
                key + " must be between 1 and " + max
            );
        }

        return Number(value);
    }

    function flag(key) {
        const value = read(key)?.toLowerCase();

        if (!value) return undefined;

        if (!["true", "false"].includes(value)) {
            throw new Error(
                key + " must be true or false"
            );
        }

        return value === "true";
    }

    function money(key) {
        const value = read(key);

        if (
            value &&
            !/^\d{1,10}(\.\d{1,2})?$/.test(value)
        ) {
            throw new Error("Invalid " + key);
        }

        return value;
    }

    const min = money("minPrice");
    const max = money("maxPrice");

    if (min && max && Number(min) > Number(max)) {
        throw new Error(
            "Minimum price cannot exceed maximum price"
        );
    }

    const sort = read("sort") || "newest";

    if (
        !["newest", "price_asc", "price_desc"].includes(sort)
    ) {
        throw new Error("Invalid sorting option");
    }

    return {
        search: read("search", 200),
        category: read("category", 200),
        size: read("size"),
        color: read("color"),
        featured: flag("featured"),
        stock: flag("inStock"),
        page: number("page", 1, 1000000),
        limit: number("limit", 50, 100),
        min,
        max,
        sort
    };
}

// Display published products

exports.getProducts = async (req, res, next) => {
    let q;

    try {
        q = parseCatalog(req.query);
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    try {
        const sql = Prisma.sql;

        // Use sale price when available
        const price = sql`
            COALESCE(p."salePrice", p.price)
        `;

        // Default product conditions
        const filters = [
            sql`p.status = 'PUBLISHED'`,
            sql`p."deletedAt" IS NULL`,
            sql`c."isActive" = TRUE`
        ];

        // Product name search
        if (q.search) {
            const pattern =
                "%" +
                q.search.replace(/[!%_]/g, "!$&") +
                "%";

            filters.push(
                sql`LOWER(p.name) LIKE LOWER(${pattern}) ESCAPE '!'`
            );
        }

        // Category filter
        if (q.category) {
            filters.push(
                sql`LOWER(c.slug) = LOWER(${q.category})`
            );
        }

        // Featured products
        if (q.featured !== undefined) {
            filters.push(
                sql`p."isFeatured" = ${q.featured}`
            );
        }

        // Minimum price
        if (q.min) {
            filters.push(
                sql`${price} >= CAST(${q.min} AS NUMERIC)`
            );
        }

        // Maximum price
        if (q.max) {
            filters.push(
                sql`${price} <= CAST(${q.max} AS NUMERIC)`
            );
        }

        // Product variant conditions
        const variants = [
            sql`v."productId" = p.id`,
            sql`v."isActive" = TRUE`
        ];

        // Size filter
        if (q.size) {
            variants.push(
                sql`LOWER(v.size) = LOWER(${q.size})`
            );
        }

        // Colour filter
        if (q.color) {
            variants.push(
                sql`LOWER(v.color) = LOWER(${q.color})`
            );
        }

        const exists = (terms) => sql`
            EXISTS (
                SELECT 1
                FROM "ProductVariant" v
                WHERE ${Prisma.join(terms, " AND ")}
            )
        `;

        // Stock availability
        if (q.stock === true) {
            filters.push(
                exists([
                    ...variants,
                    sql`v.stock > 0`
                ])
            );
        } else {
            if (q.size || q.color) {
                filters.push(exists(variants));
            }

            if (q.stock === false) {
                filters.push(
                    sql`NOT ${exists([
                        ...variants,
                        sql`v.stock > 0`
                    ])}`
                );
            }
        }

        // Database query
        const from = sql`
            FROM "Product" p
            JOIN "Category" c
            ON c.id = p."categoryId"
            WHERE ${Prisma.join(filters, " AND ")}
        `;

        // Product sorting
        let order;

        if (q.sort === "price_asc") {
            order = sql`${price} ASC, p.id ASC`;
        } else if (q.sort === "price_desc") {
            order = sql`${price} DESC, p.id DESC`;
        } else {
            order = sql`
                p."createdAt" DESC, p.id DESC
            `;
        }

        // Pagination
        const offset = (q.page - 1) * q.limit;

        const result = await prisma.$transaction(
            async (tx) => {
                const [count] = await tx.$queryRaw(
                    sql`SELECT COUNT(*) AS total ${from}`
                );

                const total = Number(count.total);

                if (offset >= total) {
                    return {
                        total,
                        products: []
                    };
                }

                const ids = await tx.$queryRaw(
                    sql`
                        SELECT p.id
                        ${from}
                        ORDER BY ${order}
                        LIMIT ${q.limit}
                        OFFSET ${offset}
                    `
                );

                const rows = await tx.product.findMany({
                    where: {
                        id: {
                            in: ids.map(row => row.id)
                        }
                    },

                    include: {
                        category: true,

                        images: {
                            orderBy: [
                                { position: "asc" },
                                { id: "asc" }
                            ]
                        },

                        variants: {
                            where: {
                                isActive: true
                            }
                        }
                    }
                });

                const byId = new Map(
                    rows.map(row => [row.id, row])
                );

                return {
                    total,
                    products: ids.map(
                        row => byId.get(row.id)
                    )
                };
            },
            {
                isolationLevel: "RepeatableRead"
            }
        );

        const { total, products } = result;

        return res.status(200).json({
            success: true,

            count: products.length,

            products,

            pagination: {
                page: q.page,
                limit: q.limit,
                total,
                totalPages: Math.ceil(
                    total / q.limit
                )
            }
        });

    } catch (error) {
        next(error);
    }
};

// Display individual product
exports.getProductById = async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await prisma.product.findFirst({
            where: {
                id: Number(req.params.id),
                deletedAt: null,
                status: "PUBLISHED",
                category: {
                    isActive: true
                }
            },

            include: {
                category: true,

                images: {
                    orderBy: {
                        position: "asc"
                    }
                },

                variants: {
                    where: {
                        isActive: true
                    }
                }
            }
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.json({
            success: true,
            product
        });

    } catch (error) {
        next(error);
    }
};

// Update product
exports.updateProduct = async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const result = productSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid product details",
                errors: result.error.issues.map(
                    issue => issue.message
                )
            });
        }

        const data = result.data;
        const slug = slugify(data.name);

        if (!slug) {
            return res.status(400).json({
                success: false,
                message: "Invalid product name"
            });
        }

        const category = await prisma.category.findFirst({
            where: {
                id: data.categoryId,
                isActive: true
            }
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const product = await prisma.product.update({
            where: {
                id: Number(req.params.id),
                deletedAt: null
            },

            data: {
                ...data,
                slug,
                salePrice: data.salePrice ?? null
            }
        });

        return res.json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        next(error);
    }
};

// Soft delete product
exports.deleteProduct = async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        await prisma.product.update({
            where: {
                id: Number(req.params.id),
                deletedAt: null
            },

            data: {
                deletedAt: new Date(),
                status: "ARCHIVED"
            }
        });

        return res.json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

// Restore deleted product
exports.restoreProduct = async (req, res, next) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await prisma.product.update({
            where: {
                id: Number(req.params.id),
                deletedAt: {
                    not: null
                }
            },

            data: {
                deletedAt: null,
                status: "DRAFT"
            }
        });

        return res.json({
            success: true,
            message: "Product restored successfully",
            product
        });

    } catch (error) {
        next(error);
    }
};

// Admin product list
exports.getAdminProducts = async (req, res, next) => {
    try {
        const products = await prisma.product.findMany({
            include: {
                category: true,
                variants: true,
                images: true
            },

            orderBy: {
                createdAt: "desc"
            },

            take: 100
        });

        return res.json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        next(error);
    }
};