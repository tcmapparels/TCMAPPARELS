const express = require("express");
const prisma = require("../config/database");

const router = express.Router();

router.get("/", async (req, res) => {

    try {
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            success: true,
            server: "Running",
            database: "Connected",
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        req.log.error("Database health check failed");

        res.status(503).json({
            success: false,
            server: "Running",
            database: "Disconnected"
        });
    }
});

module.exports = router;