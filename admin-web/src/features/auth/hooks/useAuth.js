import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  selectAuth,
  selectIsAuthenticated,
  checkSession,
  loginAdmin,
  logoutAdmin,
  clearAuthError,
  clearSession,
} from "../authSlice";

// Custom hook for admin authentication
const useAuth = () => {
  const dispatch = useDispatch();

  // Retrieve authentication state from Redux
  const {
    admin,
    initializing,
    loading,
    error,
    sessionError,
  } = useSelector(selectAuth);

  // Check whether the admin is authenticated
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Verify existing authentication session
  const verifySession = useCallback(() => {
    return dispatch(checkSession()).unwrap();
  }, [dispatch]);

  // Login using email and OTP
  // Manual thunk returns a promise directly
  const login = useCallback(
    (email, otp) => {
      return dispatch(loginAdmin({ email, otp }));
    },
    [dispatch]
  );

  // Logout and revoke the backend session
  const logout = useCallback(() => {
    return dispatch(logoutAdmin()).unwrap();
  }, [dispatch]);

  // Clear authentication error
  const resetError = useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  // Clear frontend authentication state
  const resetSession = useCallback(() => {
    dispatch(clearSession());
  }, [dispatch]);

  // Expose authentication state and methods
  return {
    admin,
    initializing,
    loading,
    error,
    sessionError,
    isAuthenticated,
    verifySession,
    login,
    logout,
    resetError,
    resetSession,
  };
};

export default useAuth;