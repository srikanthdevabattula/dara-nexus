import axios from "axios";

// Default messages for common HTTP status codes
const ERROR_MESSAGES = {
  400: "Invalid request. Please check your details.",
  401: "Authentication failed or your session has expired.",
  403: "You are not authorized to perform this action.",
  404: "The requested resource was not found.",
  409: "This request conflicts with existing data.",
  413: "The uploaded file is too large.",
  422: "Please check the submitted information.",
  429: "Too many requests. Please try again later.",
  500: "Something went wrong on the server.",
  502: "The server is temporarily unavailable.",
  503: "Service unavailable. Please try again later.",
  504: "The server took too long to respond.",
};

// Convert API errors into user-friendly messages
export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  // Handle Axios errors
  if (axios.isAxiosError(error)) {

    // Handle request timeout
    if (
      error.code === "ECONNABORTED" ||
      error.code === "ETIMEDOUT"
    ) {
      return "Request timed out. Please try again.";
    }

    // Handle network errors or unreachable backend
    if (!error.response) {
      return "Unable to connect to the server. Please check your connection.";
    }

    const { status, data } = error.response;

    // Avoid exposing internal server error details
    if (status >= 500) {
      return ERROR_MESSAGES[status] || ERROR_MESSAGES[500];
    }

    // Use the backend's custom error message when available
    const backendMessage = data?.message || data?.detail;

    if (
      typeof backendMessage === "string" &&
      backendMessage.trim()
    ) {
      return backendMessage;
    }

    // Return the default message for the HTTP status
    return ERROR_MESSAGES[status] || fallback;
  }

  // Handle unexpected non-Axios errors
  return fallback;
};

// Retrieve HTTP status code from an API error
export const getErrorStatus = (error) => {
  return axios.isAxiosError(error)
    ? error.response?.status ?? null
    : null;
};

// Check whether the request failed with HTTP 401
export const isUnauthorizedError = (error) => {
  return getErrorStatus(error) === 401;
};