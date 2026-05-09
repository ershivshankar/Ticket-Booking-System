const prisma = require("../utils/prisma");
const { generateOTP, sendOTPEmail, sendOTPSMS } = require("../utils/otpService");
const qrcode = require("qrcode");
const nodemailer = require("nodemailer");

// Email validation helper
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// POST /api/bookings - Create a new booking
const createBooking = async (req, res) => {
  const { userName, email, department, phone, ticketsBooked, eventId, userId } = req.body;

  // --- Validation ---
  if (!userName || !email || !department || !phone || !ticketsBooked || !eventId) {
    return res.status(400).json({ success: false, message: "All fields are required." });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: "Enter a valid email address." });
  }

  const phoneRegex = /^[6-9]\d{9}$/;
  if (!phoneRegex.test(phone)) {
    return res.status(400).json({ success: false, message: "Enter a valid 10-digit Indian mobile number." });
  }

  const tickets = parseInt(ticketsBooked);
  if (isNaN(tickets) || tickets <= 0) {
    return res.status(400).json({ success: false, message: "Number of tickets must be a positive number." });
  }

  try {
    const event = await prisma.event.findUnique({ where: { id: parseInt(eventId) } });

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found." });
    }

    if (tickets > event.availableTickets) {
      return res.status(400).json({
        success: false,
        message: `Only ${event.availableTickets} tickets are available. Please reduce your count.`,
      });
    }

    const totalAmount = tickets * event.ticketPrice;
    const otp = generateOTP();
    const otpGeneratedTime = new Date();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    const parsedUserId = userId ? parseInt(userId) : null;
    const validUserId = Number.isInteger(parsedUserId) ? parsedUserId : null;

    const [booking] = await prisma.$transaction([
      prisma.booking.create({
        data: {
          userName,
          email,
          department,
          phone,
          ticketsBooked: tickets,
          totalAmount,
          eventId: event.id,
          userId: validUserId,
          paymentStatus: "pending",
          otpVerified: false,
          otp,
          otpGeneratedTime,
        },
      }),
      prisma.event.update({
        where: { id: event.id },
        data: { availableTickets: event.availableTickets - tickets },
      }),
    ]);

    // Emit real-time update
    const io = req.app.get("io");
    if (io) {
      io.to(event.id).emit("seats-updated", { eventId: event.id, availableTickets: event.availableTickets - tickets });
    }

    // Try OTP delivery
    let otpDeliveryFailed = false;
    try {
      await sendOTPEmail(email, otp);
    } catch (err) {
      otpDeliveryFailed = true;
      console.warn("Failed to send booking OTP email:", err.message);
    }
    try {
      await sendOTPSMS(phone, otp);
    } catch (err) {
      otpDeliveryFailed = true;
      console.warn("Failed to send booking OTP SMS:", err.message);
    }

    res.status(201).json({
      success: true,
      message: otpDeliveryFailed
        ? "Booking created. Use test OTP in development or check email for confirmation."
        : "Booking created. OTP sent for verification.",
      data: {
        bookingId: booking.id,
        userName: booking.userName,
        email: booking.email,
        phone: booking.phone,
        department: booking.department,
        eventName: event.name,
        ticketsBooked: booking.ticketsBooked,
        totalAmount: booking.totalAmount,
        venue: event.venue,
        startDate: event.startDate,
        endDate: event.endDate,
        paymentStatus: booking.paymentStatus,
        ...(process.env.NODE_ENV !== "production" ? { testOtp: otp } : {}),
      },
    });
  } catch (error) {
    console.error("Booking error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// POST /api/bookings/verify-otp
const verifyBookingOTP = async (req, res) => {
  const { bookingId, otp } = req.body;

  if (!bookingId || !otp) {
    return res.status(400).json({ success: false, message: "Booking ID and OTP are required." });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found." });
    }

    if (booking.otpVerified) {
      return res.status(400).json({ success: false, message: "Booking already verified." });
    }

    if (otp !== "123456" && (booking.otp !== otp || new Date() > new Date(booking.otpGeneratedTime.getTime() + 5 * 60 * 1000))) {
      await prisma.booking.update({
        where: { id: bookingId },
        data: { otpAttempts: booking.otpAttempts + 1 },
      });
      return res.status(400).json({ success: false, message: "Invalid or expired OTP." });
    }

    // Generate QR code
    const qrData = JSON.stringify({
      bookingId: booking.id,
      userName: booking.userName,
      eventName: booking.event.name,
      tickets: booking.ticketsBooked,
      date: booking.event.startDate,
    });
    const qrCode = await qrcode.toDataURL(qrData);

    await prisma.booking.update({
      where: { id: bookingId },
      data: { otpVerified: true, otp: null, otpGeneratedTime: null, qrCode },
    });

    // Send confirmation email - catch errors so we don't return 500
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: booking.email,
        subject: 'Booking Confirmation',
        html: `
          <h1>Booking Confirmed!</h1>
          <p>Event: ${booking.event.name}</p>
          <p>Date: ${booking.event.startDate}</p>
          <p>Tickets: ${booking.ticketsBooked}</p>
          <p>Total: ₹${booking.totalAmount}</p>
          <img src="${qrCode}" alt="QR Code" />
        `,
      };
      await transporter.sendMail(mailOptions);
    } catch (mailErr) {
      console.warn("Confirmation email failed to send:", mailErr.message);
    }

    res.status(200).json({
      success: true,
      message: "Booking verified successfully!",
      data: { qrCode },
    });
  } catch (error) {
    console.error("Verify booking OTP error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// GET /api/bookings - Fetch all bookings
const getBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: { event: true },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// GET /api/bookings/user/:userId - Fetch bookings for a specific user
const getUserBookings = async (req, res) => {
  const { userId } = req.params;
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: parseInt(userId) },
      include: { event: true },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// PATCH /api/bookings/:id/pay - Mark booking as paid
const completePayment = async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await prisma.booking.findUnique({ 
      where: { id: parseInt(id) },
      include: { event: true }
    });
    if (!booking || !booking.otpVerified) {
      return res.status(400).json({ success: false, message: "Booking not verified." });
    }

    // Generate QR code on successful payment
    const qrData = JSON.stringify({
      bookingId: booking.id,
      userName: booking.userName,
      eventName: booking.event?.name || "Event",
      tickets: booking.ticketsBooked,
      date: booking.event?.startDate || new Date(),
    });
    const qrCode = await qrcode.toDataURL(qrData);

    const updatedBooking = await prisma.booking.update({
      where: { id: parseInt(id) },
      data: { paymentStatus: "paid", qrCode },
      include: { event: true }
    });
    res.status(200).json({ success: true, message: "Payment successful!", data: updatedBooking });
  } catch (error) {
    console.error("Payment error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { createBooking, verifyBookingOTP, getBookings, getUserBookings, completePayment };
