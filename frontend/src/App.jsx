import React, { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import OTPVerificationPage from "./pages/OTPVerificationPage";
import BookingOTPPage from "./pages/BookingOTPPage";
import Dashboard from "./pages/Dashboard";
import BookingPage from "./pages/BookingPage";
import PaymentPage from "./pages/PaymentPage";
import SuccessPage from "./pages/SuccessPage";
import Chatbot from "./components/Chatbot";
import "./index.css";

// Simple client-side router using state
// Pages: "login" | "register" | "otp" | "dashboard" | "booking" | "booking-otp" | "payment" | "success"

function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null); // { id, name, email }
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingData, setBookingData] = useState(null); // form data before payment
  const [bookingResult, setBookingResult] = useState(null); // result after booking created
  const [otpUserId, setOtpUserId] = useState(null);
  const [otpType, setOtpType] = useState(""); // "register" or "login"
  const [testOtp, setTestOtp] = useState("");

  // Load user from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("campustix_user");
    if (stored) {
      setUser(JSON.parse(stored));
      setPage("dashboard");
    }
  }, []);

  const navigate = (target) => setPage(target);

  const handleLogin = (userData) => {
    if (userData.requiresOTP) {
      setOtpUserId(userData.userId);
      setOtpType("login");
      setTestOtp(userData.testOtp || "");
      setPage("otp");
    } else {
      setUser(userData.user);
      localStorage.setItem("campustix_user", JSON.stringify(userData.user));
      setPage("dashboard");
    }
  };

  const handleRegister = (data) => {
    setOtpUserId(data.userId);
    setOtpType("register");
    setTestOtp(data.testOtp || "");
    setPage("otp");
  };

  const handleOtpVerified = (data) => {
    setUser(data.user);
    localStorage.setItem("campustix_user", JSON.stringify(data.user));
    setPage("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("campustix_user");
    setPage("login");
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setPage("booking");
  };

  const handleBookingSubmit = (form, result) => {
    setBookingData(form);
    setBookingResult(result);
    setPage("booking-otp"); // Navigate to OTP verification instead of payment directly
  };

  const handleBookingOtpVerified = (updatedResult) => {
    setBookingResult(updatedResult);
    setPage("payment");
  };

  const handlePaymentSuccess = (updatedResult) => {
    setBookingResult(updatedResult);
    setPage("success");
  };

  const handleReset = () => {
    setSelectedEvent(null);
    setBookingData(null);
    setBookingResult(null);
    setPage("dashboard");
  };

  // Route guard: if not logged in and trying to access protected pages, send to login
  useEffect(() => {
    if (!user && !["login", "register", "otp"].includes(page)) {
      setPage("login");
    }
  }, [page, user]);

  return (
    <>
      {page !== "login" && page !== "register" && page !== "otp" && <Chatbot />}
      {(() => {
        switch (page) {
          case "login":
            return <LoginPage onLogin={handleLogin} onGoRegister={() => navigate("register")} />;
          case "register":
            return <RegisterPage onRegistered={handleRegister} onGoLogin={() => navigate("login")} />;
          case "otp":
            return (
              <OTPVerificationPage
                userId={otpUserId}
                testOtp={testOtp}
                onVerified={handleOtpVerified}
                onBack={() => navigate("login")}
              />
            );
          case "dashboard":
            return <Dashboard user={user} onLogout={handleLogout} onSelectEvent={handleSelectEvent} />;
          case "booking":
            return (
              <BookingPage
                user={user}
                event={selectedEvent}
                onBack={() => navigate("dashboard")}
                onProceedToPayment={handleBookingSubmit}
              />
            );
          case "booking-otp":
            return (
              <BookingOTPPage
                bookingResult={bookingResult}
                onVerified={handleBookingOtpVerified}
                onBack={() => navigate("booking")}
              />
            );
          case "payment":
            return (
              <PaymentPage
                bookingResult={bookingResult}
                onPaySuccess={handlePaymentSuccess}
                onBack={() => navigate("booking")}
              />
            );
          case "success":
            return <SuccessPage bookingResult={bookingResult} onDone={handleReset} />;
          default:
            return <LoginPage onLogin={handleLogin} onGoRegister={() => navigate("register")} />;
        }
      })()}
    </>
  );
}

export default App;
