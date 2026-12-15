import { configureStore } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

import authReducer, {
  clearSession,
} from "../features/auth/authSlice";

import collegeReducer, {
  resetCollegeState,
} from "../features/colleges/collegeSlice";

import {
  configureAuthInterceptor,
} from "../lib/axios";

// Configure the centralized Redux store
const store = configureStore({
  reducer: {
    auth: authReducer,
    colleges: collegeReducer,
  },

  // Disable Redux DevTools
  devTools: false,
});

// Track the previous authenticated admin
let previousAdmin = store.getState().auth.admin;

// Clear college data when the admin session ends
store.subscribe(() => {
  const currentAdmin = store.getState().auth.admin;

  const sessionEnded = previousAdmin && !currentAdmin;

  // Update before dispatching to prevent recursive dispatch
  previousAdmin = currentAdmin;

  if (sessionEnded) {
    store.dispatch(resetCollegeState());
  }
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
    toast.error(
      "Your session is no longer valid. Please log in again.",
      {
        id: "session-expired",
      }
    );
  },
});

// Export the Redux store
export default store;