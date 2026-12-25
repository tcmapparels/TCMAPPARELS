const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const prisma = require("../config/database");

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

const generateAccessToken = (userId, sessionId) => {
    return jwt.sign(
        {
            id: userId,
            sessionId
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "15m",
            algorithm: "HS256"
        }
    );
};

const generateRefreshToken = () => {
    return crypto.randomBytes(48).toString("hex");
};

const hashToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth"
};

const createSession = async (userId) => {
    const refreshToken = generateRefreshToken();

    const session = await prisma.session.create({
        data: {
            userId,
            refreshTokenHash: hashToken(refreshToken),
            expiresAt: new Date(
                Date.now() + SESSION_DURATION
            )
        }
    });

    const accessToken = generateAccessToken(
        userId,
        session.id
    );

    return {
        accessToken,
        refreshToken,
        expiresAt: session.expiresAt
    };
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    hashToken,
    createSession,
    cookieOptions
};