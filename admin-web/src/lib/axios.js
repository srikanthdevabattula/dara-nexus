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

export default api;