const crypto = require("crypto");
const prisma = require("../config/database");
const { sendEmail } = require("./emailService");

const PURPOSE = "EMAIL_VERIFICATION";

const OTP_EXPIRY = 5 * 60 * 1000;
const RESEND_COOLDOWN = 60 * 1000;
const MAX_ATTEMPTS = 5;

const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

const hashOTP = (userId, otp) => {
    return crypto
        .createHmac("sha256", process.env.OTP_SECRET)
        .update(`${userId}:${PURPOSE}:${otp}`)
        .digest("hex");
};

const sendOTP = async (userId) => {
    const otp = generateOTP();
    const otpHash = hashOTP(userId, otp);

    const result = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`
            SELECT id FROM "User"
            WHERE id = ${userId} FOR UPDATE
        `;

        const user = await tx.user.findUniqueOrThrow({
            where: { id: userId }
        });

        if (user.emailVerified) {
            return {
                status: 400,
                message: "Email already verified"
            };
        }

        const existing = await tx.otp.findUnique({
            where: {
                userId_purpose: {
                    userId,
                    purpose: PURPOSE
                }
            }
        });

        const now = new Date();

        if (
            existing &&
            now.getTime() - existing.createdAt.getTime()
                < RESEND_COOLDOWN
        ) {
            return {
                status: 429,
                message: "Please wait 60 seconds before resending"
            };
        }

        const data = {
            otpHash,
            expiresAt: new Date(now.getTime() + OTP_EXPIRY),
            attempts: 0,
            usedAt: null,
            createdAt: now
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

        return {
            status: 200,
            email: user.email
        };
    });

    if (result.status !== 200) {
        return result;
    }

    const html = `
        <div style="font-family:Arial;
                    max-width:500px;
                    margin:auto;
                    padding:30px;
                    text-align:center;">

            <h1>TCM APPARELS</h1>

            <h2>Email Verification</h2>

            <p>Your verification code is</p>

            <div style="background:#111;
                        color:white;
                        padding:20px;
                        border-radius:10px;
                        font-size:32px;
                        letter-spacing:8px;">
                ${otp}
            </div>

            <p>This code expires in 5 minutes.</p>

            <p>Do not share this code with anyone.</p>

            <hr>

            <p>TCM APPARELS Team</p>

        </div>
    `;

    try {
        await sendEmail(
            result.email,
            "TCM APPARELS - Email Verification",
            html
        );
    } catch (error) {
        await prisma.otp.deleteMany({
            where: {
                userId,
                purpose: PURPOSE,
                otpHash
            }
        });

        throw error;
    }

    return {
        status: 200,
        message: "OTP sent successfully"
    };
};

const verifyOTP = async (userId, otp) => {
    return prisma.$transaction(async (tx) => {

        await tx.$queryRaw`
            SELECT id FROM "User"
            WHERE id = ${userId} FOR UPDATE
        `;

        const record = await tx.otp.findUnique({
            where: {
                userId_purpose: {
                    userId,
                    purpose: PURPOSE
                }
            }
        });

        if (!record || record.usedAt) {
            return {
                status: 400,
                message: "Invalid or already used OTP"
            };
        }

        if (record.expiresAt <= new Date()) {
            return {
                status: 400,
                message: "OTP expired"
            };
        }

        if (record.attempts >= MAX_ATTEMPTS) {
            return {
                status: 429,
                message: "Maximum attempts reached"
            };
        }

        const providedHash = hashOTP(userId, otp);

        const isValid = crypto.timingSafeEqual(
            Buffer.from(record.otpHash, "hex"),
            Buffer.from(providedHash, "hex")
        );

        if (!isValid) {
            await tx.otp.update({
                where: { id: record.id },
                data: {
                    attempts: { increment: 1 }
                }
            });

            return {
                status: 400,
                message: "Incorrect OTP"
            };
        }

        await tx.otp.update({
            where: { id: record.id },
            data: {
                usedAt: new Date()
            }
        });

        await tx.user.update({
            where: { id: userId },
            data: {
                emailVerified: true
            }
        });

        return {
            status: 200,
            message: "Email verified successfully"
        };
    });
};

module.exports = {
    sendOTP,
    verifyOTP
};