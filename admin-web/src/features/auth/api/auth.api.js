import api from "../../../lib/axios";

// Authentication API endpoints
const AUTH_ENDPOINTS = {
  SEND_OTP: "/auth/send-otp",
  VERIFY_OTP: "/auth/verify-otp",
  CURRENT_ADMIN: "/auth/me",
  LOGOUT: "/auth/logout",
};

// Send OTP to the authorized admin email
export const sendOtp = async (email) => {
  const response = await api.post(
    AUTH_ENDPOINTS.SEND_OTP,
    { email }
  );

  return response.data;
};

// Verify OTP and establish the admin session
// Backend sends the JWT through an HttpOnly cookie
export const verifyOtp = async (email, otp) => {
  const response = await api.post(
    AUTH_ENDPOINTS.VERIFY_OTP,
    { email, otp }
  );

  return response.data;
};

// Retrieve the currently authenticated admin
export const getCurrentAdmin = async () => {
  const response = await api.get(
    AUTH_ENDPOINTS.CURRENT_ADMIN
  );

  return response.data;
};

// Revoke the current session and clear the authentication cookie
export const logout = async () => {
  const response = await api.post(
    AUTH_ENDPOINTS.LOGOUT
  );

  return response.data;
};