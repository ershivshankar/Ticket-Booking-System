const crypto = require('crypto');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generateOTP = () => {
  // In development, always return the test code for easy access
  if (process.env.NODE_ENV !== 'production') {
    return "123456";
  }
  return crypto.randomInt(100000, 999999).toString();
};

const sendOTPEmail = async (email, otp) => {
  // Always log OTP to terminal for easier development/testing
  console.log("\n" + "=".repeat(50));
  console.log(`🔑 OTP FOR: ${email}`);
  console.log(`👉 YOUR CODE: ${otp}`);
  console.log("=".repeat(50) + "\n");

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your OTP for Ticket Booking',
    text: `Your OTP is: ${otp}. It expires in 5 minutes.`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully to ${email}`);
  } catch (error) {
    console.error(`❌ Failed to send email to ${email}:`, error.message);
    if (error.code === 'EAUTH') {
      console.error("💡 TIP: This is an authentication error. Make sure you are using a Gmail 'App Password' instead of your regular password.");
    }
  }
};

const sendOTPSMS = async (phone, otp) => {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
    console.log(`SMS OTP for ${phone}: ${otp}`); // Fallback for development
    return;
  }
  const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  await twilioClient.messages.create({
    body: `Your OTP is: ${otp}. It expires in 5 minutes.`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });
};

module.exports = { generateOTP, sendOTPEmail, sendOTPSMS };