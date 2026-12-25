require("dotenv").config();

// ==========================================
// IMPORT PACKAGES
// ==========================================

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const pinoHttp = require("pino-http");
const cookieParser = require("cookie-parser");
const http = require("node:http");

// ==========================================
// LOGGER AND DATABASE
// ==========================================

const logger = require("./src/utils/logger");
const prisma = require("./src/config/database");

// ==========================================
// MIDDLEWARE
// ==========================================

const {
    apiLimiter,
    loginLimiter
} = require("./src/middleware/rateLimiter");

const notFound = require(
    "./src/middleware/notFound"
);

const errorHandler = require(
    "./src/middleware/errorMiddleware"
);

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

const authRoutes = require(
    "./src/routes/authRoutes"
);

const sessionRoutes = require(
    "./src/routes/sessionRoutes"
);

const verificationRoutes = require(
    "./src/routes/verificationRoutes"
);

const passwordRoutes = require(
    "./src/routes/passwordRoutes"
);

// ==========================================
// PRODUCT MANAGEMENT ROUTES
// ==========================================

const productRoutes = require(
    "./src/routes/productRoutes"
);

const categoryRoutes = require(
    "./src/routes/categoryRoutes"
);

// ==========================================
// HEALTH CHECK ROUTES
// ==========================================

const healthRoutes = require(
    "./src/routes/healthRoutes"
);

// ==========================================
// INITIALIZE EXPRESS APPLICATION
// ==========================================

const app = express();

const PORT = Number(process.env.PORT || 5000);

// ==========================================
// SECURITY CONFIGURATION
// ==========================================

app.disable("x-powered-by");

app.use(helmet());

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
    process.env.FRONTEND_URL,
    process.env.ADMIN_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true,

    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Idempotency-Key"
    ]
}));

// ==========================================
// REQUEST LOGGING
// ==========================================

app.use(pinoHttp({
    logger
}));

// ==========================================
// RESPONSE COMPRESSION
// ==========================================

app.use(compression());

// ==========================================
// API RATE LIMITING
// ==========================================

const payments = require("./src/controllers/testPayments");

if (payments.enabled) {

  app.post(
    "/api/payments/webhook",

    express.raw({
      type: "application/json",
      limit: "256kb"
    }),

    payments.webhook
  );
}

app.use("/api", apiLimiter);

app.use("/api/auth/login", loginLimiter);

// ==========================================
// REQUEST BODY PARSING
// ==========================================

app.use(express.json({
    limit: "1mb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "1mb"
}));

// ==========================================
// COOKIE MANAGEMENT
// ==========================================

app.use(cookieParser());

// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "TCM APPARELS Backend Running Successfully",
        version: "1.0.0"
    });

});

// ==========================================
// AUTHENTICATION APIs
// ==========================================

// Registration and login
app.use("/api/auth", authRoutes);

// Refresh token and logout
app.use("/api/auth", sessionRoutes);

// Email OTP verification
app.use("/api/auth", verificationRoutes);

// Forgot password and reset password
app.use("/api/auth", passwordRoutes);

// ==========================================
// PRODUCT MANAGEMENT APIs
// ==========================================

// Product CRUD operations
app.use("/api/products", productRoutes);

// Category management
app.use("/api/categories", categoryRoutes);

const inventoryRoutes = require("./src/routes/inventoryRoutes");

const productImageRoutes = require("./src/routes/productImageRoutes");

const cartRoutes = require("./src/routes/cartRoutes");

const wishlistRoutes = require("./src/routes/wishlistRoutes");

const addressRoutes = require("./src/routes/addressRoutes");

const orderRoutes = require("./src/routes/orderRoutes");

app.use("/api/inventory", inventoryRoutes);

app.use("/api/product-images", productImageRoutes);

app.use("/api/cart", cartRoutes);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/addresses", addressRoutes);

app.use("/api/orders", orderRoutes);

if (payments.enabled) {

  const protect =
    require("./src/middleware/authMiddleware");

  for (const action of ["start", "verify", "sync"]) {

    app.post(
      "/api/payments/:id/" + action,
      protect,
      payments[action]
    );
  }
}

// ==========================================
// DATABASE HEALTH MONITORING
// ==========================================

app.use("/api/health", healthRoutes);

// ==========================================
// ERROR HANDLING
// ==========================================

// Unknown API endpoints

// ==========================================
// PHASE 23 - TEST CHECKOUT UI
// ==========================================

if (payments.enabled) {

  app.use(
    "/test-checkout",

    (req, res, next) => {

      res.set(
        "Content-Security-Policy",
        "default-src 'self'; " +
        "script-src 'self' https://checkout.razorpay.com; " +
        "frame-src https://*.razorpay.com; " +
        "connect-src 'self' https://*.razorpay.com; " +
        "img-src 'self' data: https://*.razorpay.com; " +
        "style-src 'self' 'unsafe-inline'; " +
        "frame-ancestors 'none'; " +
        "base-uri 'none'"
      );

      res.set(
        "Cross-Origin-Opener-Policy",
        "same-origin-allow-popups"
      );

      res.removeHeader(
        "Cross-Origin-Embedder-Policy"
      );

      res.set("Cache-Control", "no-store");

      next();
    },

    express.static(
      require("node:path").join(
        __dirname,
        "phase23-ui"
      )
    )
  );
}

app.use(notFound);

// Centralised error handling
app.use(errorHandler);

// ==========================================
// CREATE HTTP SERVER
// ==========================================

const server = http.createServer(app);

// ==========================================
// SERVER ERROR HANDLING
// ==========================================

server.on("error", (error) => {

    if (error.code === "EADDRINUSE") {

        console.error(
            `Port ${PORT} is already in use`
        );

        console.error(
            "Stop the existing backend before restarting."
        );

    } else {

        console.error(
            "Server startup failed:",
            error.message
        );

    }

    process.exitCode = 1;
});

// ==========================================
// START BACKEND SERVER
// ==========================================

server.listen(PORT, () => {

    if (payments.enabled) {

      payments.runWorker();

      console.log(
        "Phase 23 payment routes enabled"
      );

    } else {

      console.log(
        "Phase 23 payments disabled"
      );

    }

    console.log("====================================");

    console.log("       TCM APPARELS BACKEND");

    console.log("====================================");

    console.log(`Server running on port ${PORT}`);

    console.log(`Process ID: ${process.pid}`);

    console.log(
        `Backend: http://localhost:${PORT}`
    );

    console.log(
        `Health: http://localhost:${PORT}/api/health`
    );

    console.log(
        `Products: http://localhost:${PORT}/api/products`
    );

    console.log(
        `Categories: http://localhost:${PORT}/api/categories`
    );

    console.log("====================================");

});

// ==========================================
// GRACEFUL SERVER SHUTDOWN
// ==========================================

let shuttingDown = false;

const shutdown = (signal) => {

    if (shuttingDown) return;

    shuttingDown = true;

    console.log(`${signal} received. Closing server...`);

    const timeout = setTimeout(() => {
        console.error("Shutdown timeout");
        process.exit(1);
    }, 10000);

    timeout.unref();

    server.close(async () => {

        try {

            await prisma.$disconnect();

            console.log("Database disconnected");

            console.log("Server stopped successfully");

            clearTimeout(timeout);

            process.exit(0);

        } catch (error) {

            console.error("Shutdown failed", error.message);

            process.exit(1);

        }

    });

};

process.on("SIGINT", () => shutdown("SIGINT"));

process.on("SIGTERM", () => shutdown("SIGTERM"));


app.use("/api/product-images", productImageRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);