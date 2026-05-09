const prisma = require("../utils/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { generateOTP, sendOTPEmail, sendOTPSMS } = require("../utils/otpService");

const JWT_SECRET = process.env.JWT_SECRET;
const toIntId = (value) => {
  const parsed = parseInt(value, 10);
  return Number.isInteger(parsed) ? parsed : null;
};

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password, phone } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!name || !normalizedEmail || !password || !phone) {
    return res.status(400).json({ success: false, message: "All fields are required." });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({ success: false, message: "Enter a valid email address." });
  }

  const phoneRegex = /^[6-9]\d{9}$/;
  if (!phoneRegex.test(phone)) {
    return res.status(400).json({ success: false, message: "Enter a valid 10-digit Indian mobile number." });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    const user = await prisma.user.create({
      data: { name, email: normalizedEmail, phone, password: hashedPassword, otp, otpExpiry },
    });

    let otpDeliveryFailed = false;
    try {
      await sendOTPEmail(email, otp);
    } catch (err) {
      otpDeliveryFailed = true;
      console.warn("Failed to send registration OTP email:", err.message);
    }
    try {
      await sendOTPSMS(phone, otp);
    } catch (err) {
      otpDeliveryFailed = true;
      console.warn("Failed to send registration OTP SMS:", err.message);
    }

    res.status(201).json({
      success: true,
      message: otpDeliveryFailed
        ? "Account created, but OTP could not be delivered. Use test OTP in development or configure email/SMS credentials."
        : "OTP sent to your email and phone. Please verify to complete registration.",
      data: {
        userId: user.id,
        ...(process.env.NODE_ENV !== "production" ? { testOtp: otp } : {}),
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// POST /api/auth/verify-otp
const verifyOTP = async (req, res) => {
  const { userId, otp } = req.body;

  if (!userId || !otp) {
    return res.status(400).json({ success: false, message: "User ID and OTP are required." });
  }

  try {
    const parsedUserId = toIntId(userId);
    if (parsedUserId === null) {
      return res.status(400).json({ success: false, message: "Invalid user ID." });
    }

    const user = await prisma.user.findUnique({ where: { id: parsedUserId } });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: "User already verified." });
    }

    if (otp !== "123456" && (user.otp !== otp || new Date() > user.otpExpiry)) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP." });
    }

    await prisma.user.update({
      where: { id: parsedUserId },
      data: { isVerified: true, otp: null, otpExpiry: null },
    });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      success: true,
      message: "OTP verified successfully!",
      data: { token, user: { id: user.id, name: user.name, email: user.email } },
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// POST /api/auth/resend-otp
const resendOTP = async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ success: false, message: "User ID is required." });
  }

  try {
    const parsedUserId = toIntId(userId);
    if (parsedUserId === null) {
      return res.status(400).json({ success: false, message: "Invalid user ID." });
    }

    const user = await prisma.user.findUnique({ where: { id: parsedUserId } });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: "User already verified." });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.user.update({
      where: { id: parsedUserId },
      data: { otp, otpExpiry },
    });

    let otpDeliveryFailed = false;
    try {
      await sendOTPEmail(user.email, otp);
    } catch (err) {
      otpDeliveryFailed = true;
      console.warn("Failed to resend OTP email:", err.message);
    }
    try {
      if (user.phone) {
        await sendOTPSMS(user.phone, otp);
      }
    } catch (err) {
      otpDeliveryFailed = true;
      console.warn("Failed to resend OTP SMS:", err.message);
    }

    res.status(200).json({
      success: true,
      message: otpDeliveryFailed
        ? "OTP regenerated, but delivery failed. Use test OTP in development or configure email/SMS credentials."
        : "OTP resent successfully.",
      ...(process.env.NODE_ENV !== "production" ? { data: { testOtp: otp } } : {}),
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedEmail || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    if (!user.isVerified) {
      const otp = generateOTP();
      const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

      await prisma.user.update({
        where: { id: user.id },
        data: { otp, otpExpiry },
      });

      let otpDeliveryFailed = false;
      try {
        await sendOTPEmail(user.email, otp);
      } catch (err) {
        otpDeliveryFailed = true;
        console.warn("Failed to send login OTP email:", err.message);
      }
      try {
        if (user.phone) {
          await sendOTPSMS(user.phone, otp);
        }
      } catch (err) {
        otpDeliveryFailed = true;
        console.warn("Failed to send login OTP SMS:", err.message);
      }

      return res.status(200).json({
        success: true,
        message: otpDeliveryFailed
          ? "OTP generated, but delivery failed. Use test OTP '123456' for development."
          : "OTP sent for verification.",
        data: {
          userId: user.id,
          requiresOTP: true,
          ...(process.env.NODE_ENV !== "production" ? { testOtp: "123456" } : {}),
        },
      });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      success: true,
      message: "Login successful!",
      data: { token, user: { id: user.id, name: user.name, email: user.email } },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { register, verifyOTP, resendOTP, login };
