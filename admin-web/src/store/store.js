import { configureStore } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

// Authentication reducer and actions
import authReducer, {
  clearSession,
} from "../features/auth/authSlice";

// College reducer and actions
import collegeReducer, {
  resetCollegeState,
} from "../features/colleges/collegeSlice";

// Exam reducer and actions
import examReducer, {
  resetExamState,
} from "../features/exams/examSlice";

// Centralized Axios authentication interceptor
import { configureAuthInterceptor } from "../lib/axios";

// Configure the Redux store
const store = configureStore({
  reducer: {
    auth: authReducer,
    colleges: collegeReducer,
    exams: examReducer,
  },

  devTools: false,
});

// Track the previous admin session
let previousAdmin = store.getState().auth.admin;

// Clear module data when the admin session ends
store.subscribe(() => {
  const currentAdmin = store.getState().auth.admin;

  const sessionEnded = previousAdmin && !currentAdmin;

  previousAdmin = currentAdmin;

  if (sessionEnded) {
    // Clear College Management data
    store.dispatch(resetCollegeState());

    // Clear Exam Management data
    store.dispatch(resetExamState());
  }
});

// Configure centralized unauthorized-session handling
configureAuthInterceptor({
  getSession: () => store.getState().auth.admin,

  onUnauthorized: () => {
    // Avoid duplicate session cleanup
    if (!store.getState().auth.admin) return;

    // Clear authentication state
    store.dispatch(clearSession());

    // Notify the admin
    toast.error(
      "Your session is no longer valid. Please log in again.",
      {
        id: "session-expired",
      }
    );
  },
});

export default store;