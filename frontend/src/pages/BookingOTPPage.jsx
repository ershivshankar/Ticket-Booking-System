import React, { useState, useEffect } from "react";
import { verifyBookingOTP } from "../services/api";
import OTPInput from "../components/OTPInput";
import "./PageStyles.css";

const BookingOTPPage = ({ bookingResult, onVerified, onBack }) => {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(300); // 5 minutes

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      setError("Please enter a 6-digit OTP.");
      return;
    }
    setLoading(true);
    try {
      const res = await verifyBookingOTP({ 
        bookingId: bookingResult.bookingId, 
        otp 
      });
      if (res.success) {
        onVerified({ ...bookingResult, ...res.data });
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed. Check the code and try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
      </div>

      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-icon">📧</span>
          <h1>Verify<span className="grad-text">Booking</span></h1>
          <p>We've sent a verification code to <strong>{bookingResult.email}</strong></p>
        </div>

        {bookingResult.testOtp && (
          <div className="alert alert-info">
            🚀 Development Mode: Use test OTP <strong>{bookingResult.testOtp}</strong>
          </div>
        )}

        <div className="booking-summary-mini">
          <div className="mini-row">
            <span>Event:</span>
            <strong>{bookingResult.eventName}</strong>
          </div>
          <div className="mini-row">
            <span>Tickets:</span>
            <strong>{bookingResult.ticketsBooked}</strong>
          </div>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <div className="otp-container">
          <OTPInput value={otp} onChange={setOtp} />
        </div>

        <button
          id="verify-booking-btn"
          onClick={handleVerify}
          className="btn-primary-full"
          disabled={loading || otp.length !== 6}
        >
          {loading ? <span className="spinner" /> : "Verify & Proceed to Payment"}
        </button>

        <div className="otp-timer">
          <p>Code expires in: <span className={timer < 60 ? "text-danger" : ""}>{formatTime(timer)}</span></p>
        </div>

        <p className="auth-switch">
          <button className="link-btn" onClick={onBack}>
            ← Change Booking Details
          </button>
        </p>
      </div>
    </div>
  );
};

export default BookingOTPPage;
