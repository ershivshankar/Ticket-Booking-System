import axios from "axios";

const API_URL = "http://localhost:5000/api";

// ─── Events ──────────────────────────────────────────────────────────────────
export const getEvents = async () => {
  const response = await axios.get(`${API_URL}/events`);
  return response.data;
};

export const getEventById = async (id) => {
  const response = await axios.get(`${API_URL}/events/${id}`);
  return response.data;
};

// ─── Bookings ─────────────────────────────────────────────────────────────────
export const createBooking = async (bookingData) => {
  const response = await axios.post(`${API_URL}/bookings`, bookingData);
  return response.data;
};

export const verifyBookingOTP = async (data) => {
  const response = await axios.post(`${API_URL}/bookings/verify-otp`, data);
  return response.data;
};

export const completePayment = async (bookingId) => {
  const response = await axios.patch(`${API_URL}/bookings/${bookingId}/pay`);
  return response.data;
};

export const getUserBookings = async (userId) => {
  const response = await axios.get(`${API_URL}/bookings/user/${userId}`);
  return response.data;
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const registerUser = async (userData) => {
  const response = await axios.post(`${API_URL}/auth/register`, userData);
  return response.data;
};

export const verifyOTP = async (data) => {
  const response = await axios.post(`${API_URL}/auth/verify-otp`, data);
  return response.data;
};

export const resendOTP = async (data) => {
  const response = await axios.post(`${API_URL}/auth/resend-otp`, data);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await axios.post(`${API_URL}/auth/login`, credentials);
  return response.data;
};

// ─── Chatbot ─────────────────────────────────────────────────────────────────
export const sendChatMessage = async (message) => {
  const response = await axios.post(`${API_URL}/chatbot/message`, { message });
  return response.data;
};

// ─── Maps ────────────────────────────────────────────────────────────────────
export const getDirections = async (origin, destination) => {
  const response = await axios.get(`${API_URL}/maps/directions`, {
    params: { origin, destination },
  });
  return response.data;
};

// ─── Payment ─────────────────────────────────────────────────────────────────
export const createPaymentOrder = async (amount) => {
  const response = await axios.post(`${API_URL}/payment/create-order`, { amount });
  return response.data;
};
