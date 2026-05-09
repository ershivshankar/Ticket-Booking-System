import React, { useState, useEffect } from "react";
import { verifyOTP, resendOTP } from "../services/api";
import OTPInput from "../components/OTPInput";
import "./PageStyles.css";

const OTPVerificationPage = ({ userId, testOtp, onVerified, onBack }) => {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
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
      const res = await verifyOTP({ userId, otp });
      if (res.success) {
        onVerified(res.data);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      const res = await resendOTP({ userId });
      if (res.success) {
        setTimer(300);
        setError("");
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Resend failed.");
    } finally {
      setResendLoading(false);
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
          <span className="logo-icon">🔐</span>
          <h1>Verify<span className="grad-text">OTP</span></h1>
          <p>Enter the 6-digit code sent to your email and phone</p>
        </div>

        {testOtp && (
          <div className="alert alert-info">
            🚀 Development Mode: Use test OTP <strong>{testOtp}</strong>
          </div>
        )}

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <div className="otp-container">
          <OTPInput value={otp} onChange={setOtp} />
        </div>

        <button
          onClick={handleVerify}
          className="btn-primary-full"
          disabled={loading || otp.length !== 6}
        >
          {loading ? <span className="spinner" /> : "Verify OTP"}
        </button>

        <div className="otp-timer">
          {timer > 0 ? (
            <p>Resend OTP in {formatTime(timer)}</p>
          ) : (
            <button
              onClick={handleResend}
              className="link-btn"
              disabled={resendLoading}
            >
              {resendLoading ? "Resending..." : "Resend OTP"}
            </button>
          )}
        </div>

        <p className="auth-switch">
          <button className="link-btn" onClick={onBack}>
            Back to Login
          </button>
        </p>
      </div>
    </div>
  );
};

export default OTPVerificationPage;