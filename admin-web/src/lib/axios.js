import axios from "axios";
import { ENV } from "../config/env";

// Centralized Axios instance for all backend API requests
const api = axios.create({
  // Backend base URL from environment configuration
  baseURL: ENV.API_BASE_URL,

  // Enable cookie-based authentication
  withCredentials: true,

  // Maximum request timeout: 2 minutes
  timeout: 120000,

  // Expected response format
  headers: {
    Accept: "application/json",
  },
});

// Authentication callbacks
let authCallbacks = null;

// Register authentication callbacks from the application
export const configureAuthInterceptor = (callbacks) => {
  authCallbacks = callbacks;

  // Remove callbacks when the application unmounts
  return () => {
    if (authCallbacks === callbacks) {
      authCallbacks = null;
    }
  };
};

// Authentication endpoints that handle their own errors
const AUTH_ENDPOINTS = new Set([
  "/auth/send-otp",
  "/auth/verify-otp",
  "/auth/me",
  "/auth/logout",
]);

// Check whether the request belongs to authentication APIs
const isAuthRequest = (config) => {
  const url = config?.url || "";

  // Remove query parameters and trailing slashes
  const path = url.split("?")[0].replace(/\/+$/, "");

  return AUTH_ENDPOINTS.has(path);
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Capture the current session before sending the request
    config.authSession =
      authCallbacks?.getSession() ?? null;

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Return successful responses without modification
    return response;
  },

  (error) => {
    const status = error.response?.status;

    // Handle unauthorized responses from protected APIs
    if (
      status === 401 &&
      !isAuthRequest(error.config) &&
      authCallbacks
    ) {
      const requestSession = error.config?.authSession;
      const currentSession = authCallbacks.getSession();

      // Ignore responses from old or unauthenticated sessions
      if (
        requestSession &&
        currentSession &&
        requestSession === currentSession
      ) {
        // Notify the application that the session is invalid
        authCallbacks.onUnauthorized();
      }
    }

    // Allow individual API callers to handle the error
    return Promise.reject(error);
  }
);

export default api;