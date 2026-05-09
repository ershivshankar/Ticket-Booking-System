const nodemailer = require("nodemailer");

// ─── OTP Generation ──────────────────────────────────────────────────────────
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ─── Email Transporter ───────────────────────────────────────────────────────
// Uses Ethereal (free test SMTP) by default. Replace with your real SMTP for production.
let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;

  // Check if real SMTP credentials are provided via env
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Fallback: create Ethereal test account (emails viewable at https://ethereal.email)
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log("📧 Using Ethereal test email account:", testAccount.user);
  }

  return transporter;
};

// ─── Send OTP Email ──────────────────────────────────────────────────────────
const sendOtpEmail = async (email, otp, userName) => {
  const transport = await getTransporter();

  const mailOptions = {
    from: '"CampusTix 🎟️" <noreply@campustix.com>',
    to: email,
    subject: "🔐 Your OTP for Ticket Booking - CampusTix",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; background: #0a0a1a; color: #fff; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #7928ca, #00b8ff); padding: 24px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">🎟️ CampusTix</h1>
          <p style="margin: 4px 0 0; opacity: 0.9; font-size: 14px;">Verify Your Booking</p>
        </div>
        <div style="padding: 32px 24px; text-align: center;">
          <p style="color: #ccc; font-size: 15px; margin-bottom: 8px;">Hi <strong>${userName}</strong>,</p>
          <p style="color: #8888aa; font-size: 14px; margin-bottom: 24px;">Use this OTP to confirm your ticket booking:</p>
          <div style="background: rgba(187,134,252,0.15); border: 2px dashed rgba(187,134,252,0.4); border-radius: 12px; padding: 20px; display: inline-block; margin-bottom: 24px;">
            <span style="font-size: 36px; font-weight: 900; letter-spacing: 12px; color: #bb86fc;">${otp}</span>
          </div>
          <p style="color: #ff6680; font-size: 13px; margin-bottom: 8px;">⏰ This OTP expires in <strong>2 minutes</strong></p>
          <p style="color: #666; font-size: 12px;">If you didn't request this, please ignore this email.</p>
        </div>
      </div>
    `,
  };

  const info = await transport.sendMail(mailOptions);
  console.log("📧 OTP email sent:", info.messageId);

  // Log Ethereal preview URL if using test account
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log("📧 Preview URL:", previewUrl);
  }

  return info;
};

// ─── Verify OTP ──────────────────────────────────────────────────────────────
const OTP_EXPIRY_MS = 2 * 60 * 1000; // 2 minutes
const MAX_ATTEMPTS = 5;

const verifyOtp = (booking, inputOtp) => {
  // Check max attempts
  if (booking.otpAttempts >= MAX_ATTEMPTS) {
    return { valid: false, message: "Maximum OTP attempts exceeded. Please create a new booking." };
  }

  // Check if OTP exists
  if (!booking.otp || !booking.otpGeneratedTime) {
    return { valid: false, message: "No OTP found. Please request a new one." };
  }

  // Check expiry
  const elapsed = Date.now() - new Date(booking.otpGeneratedTime).getTime();
  if (elapsed > OTP_EXPIRY_MS) {
    return { valid: false, message: "OTP has expired. Please request a new one." };
  }

  // Check OTP match
  if (booking.otp !== inputOtp) {
    return { valid: false, message: `Invalid OTP. ${MAX_ATTEMPTS - booking.otpAttempts - 1} attempts remaining.` };
  }

  return { valid: true, message: "OTP verified successfully!" };
};

module.exports = { generateOtp, sendOtpEmail, verifyOtp };
