const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { z } = require("zod");

const prisma = require("../config/database");
const { sendEmail } = require("../services/emailService");
const logger = require("../utils/logger");

const PURPOSE = "PASSWORD_RESET";
const OTP_EXPIRY = 5 * 60 * 1000;
const COOLDOWN = 60 * 1000;
const MAX_ATTEMPTS = 5;

const emailSchema = z.string()
    .trim()
    .email()
    .toLowerCase();

const hashOTP = (userId, otp) => {
    return crypto
        .createHmac("sha256", process.env.OTP_SECRET)
        .update(`${userId}:${PURPOSE}:${otp}`)
        .digest("hex");
};

// Generate and send recovery OTP
const issueResetOTP = async (email) => {

    const otp = crypto.randomInt(
        100000, 1000000
    ).toString();

    const result = await prisma.$transaction(async (tx) => {

        const rows = await tx.$queryRaw`
            SELECT id FROM "User"
            WHERE email = ${email}
            AND "emailVerified" = true
            FOR UPDATE
        `;

        if (!rows.length) return null;

        const userId = rows[0].id;

        const existing = await tx.otp.findUnique({
            where: {
                userId_purpose: {
                    userId,
                    purpose: PURPOSE
                }
            }
        });

        if (
            existing &&
            Date.now() - existing.createdAt.getTime()
                < COOLDOWN
        ) {
            return null;
        }

        const otpHash = hashOTP(userId, otp);

        const data = {
            otpHash,
            expiresAt: new Date(Date.now() + OTP_EXPIRY),
            attempts: 0,
            usedAt: null,
            createdAt: new Date()
        };

        await tx.otp.upsert({
            where: {
                userId_purpose: {
                    userId,
                    purpose: PURPOSE
                }
            },

            update: data,

            create: {
                userId,
                purpose: PURPOSE,
                ...data
            }
        });

        return { userId, otpHash };
    });

    if (!result) return;

    const html = `
        <div style="font-family:Arial;
                    max-width:500px;
                    margin:auto;
                    padding:30px;
                    text-align:center;">

            <h1>TCM APPARELS</h1>

            <h2>Password Reset Request</h2>

            <p>Your password recovery code is</p>

            <div style="background:#111;
                        color:white;
                        padding:20px;
                        border-radius:10px;
                        font-size:32px;
                        letter-spacing:8px;">
                ${otp}
            </div>

            <p>This code expires in 5 minutes.</p>

            <p>Never share this code with anyone.</p>

            <p>If you did not request this,
            you can ignore this email.</p>

            <hr>

            <p>TCM APPARELS Team</p>
        </div>
    `;

    try {
        await sendEmail(
            email,
            "TCM APPARELS - Password Reset OTP",
            html
        );

    } catch (error) {
        await prisma.otp.updateMany({
            where: {
                userId: result.userId,
                purpose: PURPOSE,
                otpHash: result.otpHash
            },
            data: {
                usedAt: new Date()
            }
        });

        throw error;
    }
};

// Forgot password API
exports.forgotPassword = async (req, res) => {

    const result = emailSchema.safeParse(req.body?.email);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid email address"
        });
    }

    res.status(202).json({
        success: true,
        message: "If the account is verified, a reset code will be sent."
    });

    // Avoid revealing whether the account exists
    issueResetOTP(result.data).catch(() => {
        logger.error("Password recovery email failed");
    });
};

// Reset password API
exports.resetPassword = async (req, res, next) => {

    try {
        const schema = z.object({
            email: emailSchema,

            otp: z.string().regex(/^\d{6}$/),

            newPassword: z.string().min(12).refine(
                value => Buffer.byteLength(
                    value, "utf8"
                ) <= 72
            )
        });

        const result = schema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid email, OTP or password"
            });
        }

        const {
            email,
            otp,
            newPassword
        } = result.data;

        const updated = await prisma.$transaction(
            async (tx) => {

                const rows = await tx.$queryRaw`
                    SELECT id FROM "User"
                    WHERE email = ${email}
                    AND "emailVerified" = true
                    FOR UPDATE
                `;

                if (!rows.length) return false;

                const userId = rows[0].id;

                const record = await tx.otp.findUnique({
                    where: {
                        userId_purpose: {
                            userId,
                            purpose: PURPOSE
                        }
                    }
                });

                if (
                    !record ||
                    record.usedAt ||
                    record.expiresAt <= new Date() ||
                    record.attempts >= MAX_ATTEMPTS
                ) {
                    return false;
                }

                const providedHash = hashOTP(userId, otp);

                const valid = crypto.timingSafeEqual(
                    Buffer.from(record.otpHash, "hex"),
                    Buffer.from(providedHash, "hex")
                );

                if (!valid) {
                    await tx.otp.update({
                        where: { id: record.id },
                        data: {
                            attempts: { increment: 1 }
                        }
                    });

                    return false;
                }

                const hashedPassword = await bcrypt.hash(
                    newPassword,
                    12
                );

                await tx.user.update({
                    where: { id: userId },
                    data: {
                        password: hashedPassword
                    }
                });

                await tx.otp.updateMany({
                    where: {
                        userId,
                        usedAt: null
                    },
                    data: {
                        usedAt: new Date()
                    }
                });

                await tx.session.updateMany({
                    where: {
                        userId,
                        revokedAt: null
                    },
                    data: {
                        revokedAt: new Date()
                    }
                });

                return true;
            }
        );

        if (!updated) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired recovery code"
            });
        }

        sendEmail(
            email,
            "TCM APPARELS - Password Changed",
            `
            <h2>Password Updated Successfully</h2>
            <p>Your account password has been changed.</p>
            <p>All existing sessions have been logged out.</p>
            <p>If this was not you, contact our support team immediately.</p>
            <p>TCM APPARELS Team</p>
            `
        ).catch(() => {
            logger.error("Password confirmation email failed");
        });

        return res.json({
            success: true,
            message: "Password reset successful. Please login again."
        });

    } catch (error) {
        next(error);
    }
};