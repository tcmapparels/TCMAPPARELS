const prisma = require("../config/database");

const {
    generateAccessToken,
    generateRefreshToken,
    hashToken,
    cookieOptions
} = require("../services/tokenService");

// Refresh access token
exports.refresh = async (req, res, next) => {
    try {
        const token = req.cookies.refreshToken;

        if (!token || typeof token !== "string") {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing"
            });
        }

        const oldHash = hashToken(token);

        const session = await prisma.session.findUnique({
            where: {
                refreshTokenHash: oldHash
            }
        });

        if (
            !session ||
            session.revokedAt ||
            session.expiresAt <= new Date()
        ) {
            return res.status(401).json({
                success: false,
                message: "Session expired or invalid"
            });
        }

        const newRefreshToken = generateRefreshToken();

        const updated = await prisma.session.updateMany({
            where: {
                id: session.id,
                refreshTokenHash: oldHash,
                revokedAt: null,
                expiresAt: { gt: new Date() }
            },
            data: {
                refreshTokenHash: hashToken(
                    newRefreshToken
                )
            }
        });

        if (updated.count !== 1) {
            return res.status(401).json({
                success: false,
                message: "Refresh token already used"
            });
        }

        const accessToken = generateAccessToken(
            session.userId,
            session.id
        );

        res.cookie("refreshToken", newRefreshToken, {
            ...cookieOptions,
            expires: session.expiresAt
        });

        res.set("Cache-Control", "no-store");

        return res.json({
            success: true,
            message: "Token refreshed",
            token: accessToken
        });

    } catch (error) {
        next(error);
    }
};

// Logout from current device
exports.logout = async (req, res, next) => {
    try {
        const token = req.cookies.refreshToken;

        if (typeof token === "string" && token) {
            await prisma.session.updateMany({
                where: {
                    refreshTokenHash: hashToken(token),
                    revokedAt: null
                },
                data: {
                    revokedAt: new Date()
                }
            });
        }

        res.clearCookie("refreshToken", cookieOptions);

        return res.json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {
        next(error);
    }
};

// Logout from all devices
exports.logoutAll = async (req, res, next) => {
    try {
        await prisma.session.updateMany({
            where: {
                userId: req.user.id,
                revokedAt: null
            },
            data: {
                revokedAt: new Date()
            }
        });

        res.clearCookie("refreshToken", cookieOptions);

        return res.json({
            success: true,
            message: "Logged out from all devices"
        });

    } catch (error) {
        next(error);
    }
};