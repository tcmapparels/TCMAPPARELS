const prisma = require("../config/database");
const slugify = require("../utils/slugify");
const { z } = require("zod");

const categorySchema = z.object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(1000).optional()
});

// Create category
exports.createCategory = async (req, res, next) => {
    try {
        const result = categorySchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid category details"
            });
        }

        const { name, description } = result.data;
        const slug = slugify(name);

        if (!slug) {
            return res.status(400).json({
                success: false,
                message: "Invalid category name"
            });
        }

        const category = await prisma.category.create({
            data: {
                name,
                slug,
                description
            }
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            category
        });

    } catch (error) {
        next(error);
    }
};

// Get all active categories
exports.getCategories = async (req, res, next) => {
    try {
        const categories = await prisma.category.findMany({
            where: {
                isActive: true
            },
            orderBy: {
                name: "asc"
            }
        });

        return res.json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        next(error);
    }
};