// Read the backend API URL from the environment file
const apiUrl = import.meta.env.VITE_API_URL;

// Validate that the required environment variable exists
if (!apiUrl?.trim()) {
  throw new Error("VITE_API_URL is missing in the environment configuration");
}

// Export centralized environment configuration
export const ENV = Object.freeze({
  API_BASE_URL: apiUrl.trim().replace(/\/+$/, ""),
});