const express = require("express");
const router = express.Router();
const { createBooking, verifyBookingOTP, getBookings, getUserBookings, completePayment } = require("../controllers/bookingController");

// POST /api/bookings
router.post("/", createBooking);

// POST /api/bookings/verify-otp
router.post("/verify-otp", verifyBookingOTP);

// GET /api/bookings
router.get("/", getBookings);

// GET /api/bookings/user/:userId
router.get("/user/:userId", getUserBookings);

// PATCH /api/bookings/:id/pay
router.patch("/:id/pay", completePayment);

module.exports = router;
