const express = require("express");

const router = express.Router();

const {
    refresh,
    logout,
    logoutAll
} = require("../controllers/sessionController");

const protect = require("../middleware/authMiddleware");

router.post("/refresh", refresh);

router.post("/logout", logout);

router.post("/logout-all", protect, logoutAll);

module.exports = router;