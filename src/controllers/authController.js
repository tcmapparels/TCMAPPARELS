const prisma = require("../config/database");
const bcrypt = require("bcrypt");
const { z } = require("zod");

const {
    createSession,
    cookieOptions
} = require("../services/tokenService");

// Registration validation
const registerSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(12).refine(
        value => Buffer.byteLength(value, "utf8") <= 72,
        "Password exceeds 72 bytes"
    )
});

// Customer registration
exports.register = async (req, res, next) => {
    try {
        const result = registerSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration details"
            });
        }

        const { name, email, password } = result.data;

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: "CUSTOMER"
            },

            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        next(error);
    }
};

// Customer and Admin Login
exports.login = async (req, res, next) => {
    try {
        const loginSchema = z.object({
            email: z.string().trim().email().toLowerCase(),
            password: z.string().min(1).max(256)
        });

        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid login details"
            });
        }

        const { email, password } = result.data;

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user || !(await bcrypt.compare(
            password,
            user.password
        ))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const session = await createSession(user.id);

        res.cookie(
            "refreshToken",
            session.refreshToken,
            {
                ...cookieOptions,
                expires: session.expiresAt
            }
        );

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token: session.accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
};