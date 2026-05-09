const express = require("express");
const router = express.Router();
const { register, verifyOTP, resendOTP, login } = require("../controllers/authController");

// POST /api/auth/register
router.post("/register", register);

// POST /api/auth/verify-otp
router.post("/verify-otp", verifyOTP);

// POST /api/auth/resend-otp
router.post("/resend-otp", resendOTP);

// POST /api/auth/login
router.post("/login", login);

module.exports = router;
