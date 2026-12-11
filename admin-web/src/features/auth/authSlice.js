import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  verifyOtp,
  getCurrentAdmin,
  logout as logoutApi,
} from "./api/auth.api";

import {
  getErrorMessage,
  isUnauthorizedError,
} from "../../utils/errorHandler";

// Initial authentication state
const initialState = {
  admin: null,
  initializing: true,
  loading: false,
  error: null,
  sessionError: null,
};

// Extract only the required admin details
const extractAdmin = (response) => ({
  email: response.email,
  role: response.role,
  expiresAt: response.expiresAt,
});

// ==========================================
// ASYNC ACTIONS
// ==========================================

// 1. Check the existing admin session
export const checkSession = createAsyncThunk(
  "auth/checkSession",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getCurrentAdmin();

      return extractAdmin(response);
    } catch (error) {
      // No valid session is a normal unauthenticated state
      if (isUnauthorizedError(error)) {
        return null;
      }

      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// 2. Verify OTP and log in using a manual thunk
// Sensitive OTP values are not included in Redux actions
export const loginAdmin = ({ email, otp }) => async (dispatch) => {
  dispatch(loginStarted());

  let response;

  try {
    // Verify OTP and receive HttpOnly authentication cookie
    response = await verifyOtp(email, otp);
  } catch (error) {
    const message = getErrorMessage(error);

    dispatch(loginFailed(message));

    throw new Error(message);
  }

  try {
    // Retrieve authenticated admin details
    const currentAdmin = await getCurrentAdmin();

    const admin = extractAdmin(currentAdmin);

    // Store only non-sensitive admin details
    dispatch(loginSucceeded(admin));

    return {
      admin,
      message: response.message || "Login successful",
    };
  } catch (error) {
    // OTP verification succeeded, but session retrieval failed
    // Allow the user to retry session verification
    const message = getErrorMessage(error);

    dispatch(loginSessionFailed(message));

    throw new Error(message);
  }
};

// 3. Logout and revoke the backend session
export const logoutAdmin = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const response = await logoutApi();

      return response;
    } catch (error) {
      // Clear frontend state if the session has already expired
      if (isUnauthorizedError(error)) {
        return {
          success: true,
          message: "Session ended successfully",
        };
      }

      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// ==========================================
// AUTHENTICATION SLICE
// ==========================================

const authSlice = createSlice({
  name: "auth",

  initialState,

  // Synchronous actions
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    clearSession: (state) => {
      state.admin = null;
      state.initializing = false;
      state.loading = false;
      state.error = null;
      state.sessionError = null;
    },

    // Login request started
    loginStarted: (state) => {
      state.loading = true;
      state.error = null;
      state.sessionError = null;
    },

    // Login completed successfully
    loginSucceeded: (state, action) => {
      state.loading = false;
      state.initializing = false;
      state.admin = action.payload;
      state.error = null;
      state.sessionError = null;
    },

    // OTP verification failed
    loginFailed: (state, action) => {
      state.loading = false;
      state.admin = null;
      state.error = action.payload || "Login failed.";
    },

    // OTP verified, but session retrieval failed
    loginSessionFailed: (state, action) => {
      state.loading = false;
      state.initializing = false;
      state.admin = null;
      state.error = null;
      state.sessionError =
        action.payload || "Unable to verify session.";
    },
  },

  // Handle asynchronous action states
  extraReducers: (builder) => {
    builder

      // ====================================
      // CHECK SESSION
      // ====================================

      .addCase(checkSession.pending, (state) => {
        state.initializing = true;
        state.sessionError = null;
      })

      .addCase(checkSession.fulfilled, (state, action) => {
        state.initializing = false;
        state.admin = action.payload;
        state.sessionError = null;
      })

      .addCase(checkSession.rejected, (state, action) => {
        state.initializing = false;
        state.admin = null;
        state.sessionError =
          action.payload || "Unable to verify session.";
      })

      // ====================================
      // LOGOUT
      // ====================================

      .addCase(logoutAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(logoutAdmin.fulfilled, (state) => {
        state.loading = false;
        state.admin = null;
        state.error = null;
        state.sessionError = null;
      })

      .addCase(logoutAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Logout failed.";
      });
  },
});

// Export synchronous actions
export const {
  clearAuthError,
  clearSession,
  loginStarted,
  loginSucceeded,
  loginFailed,
  loginSessionFailed,
} = authSlice.actions;

// ==========================================
// SELECTORS
// ==========================================

// Retrieve authentication state
export const selectAuth = (state) => state.auth;

// Retrieve current admin
export const selectAdmin = (state) => state.auth.admin;

// Check authentication status
export const selectIsAuthenticated = (state) =>
  Boolean(state.auth.admin);

// Export authentication reducer
export default authSlice.reducer;