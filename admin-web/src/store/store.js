import { configureStore } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

import authReducer, {
  clearSession,
} from "../features/auth/authSlice";

import {
  configureAuthInterceptor,
} from "../lib/axios";

// Configure the centralized Redux store
const store = configureStore({
  reducer: {
    auth: authReducer,
  },

  // Disable Redux DevTools
  devTools: false,
});

// Connect Axios authentication interceptor to Redux
configureAuthInterceptor({
  // Retrieve the current admin session directly from Redux
  getSession: () => {
    return store.getState().auth.admin;
  },

  // Handle unauthorized responses from protected APIs
  onUnauthorized: () => {
    // Prevent duplicate session expiration handling
    if (!store.getState().auth.admin) {
      return;
    }

    // Clear authentication state
    store.dispatch(clearSession());

    // Display session expiration notification
    toast.error("Your session is no longer valid. Please log in again.", {
      id: "session-expired",
    });
  },
});

export default store;