const jwt = require("jsonwebtoken");
const prisma = require("../config/database");

const protect = async (req, res, next) => {
    try {
        const header = req.headers.authorization;

        if (!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const token = header.slice(7);

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        if (
            !Number.isInteger(decoded.id) ||
            typeof decoded.sessionId !== "string"
        ) {
            return res.status(401).json({
                success: false,
                message: "Please login again"
            });
        }

        const session = await prisma.session.findFirst({
            where: {
                id: decoded.sessionId,
                userId: decoded.id,
                revokedAt: null,
                expiresAt: {
                    gt: new Date()
                }
            },
            select: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        });

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Session expired or revoked"
            });
        }

        req.user = session.user;
        req.sessionId = decoded.sessionId;

        next();

    } catch (error) {
        next(error);
    }
};

module.exports = protect;