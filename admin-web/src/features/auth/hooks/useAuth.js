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

const useAuth = () => {
  // Access Redux dispatch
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
  const isAuthenticated = useSelector(
    selectIsAuthenticated
  );

  // Verify the existing admin session
  const verifySession = useCallback(() => {
    return dispatch(checkSession()).unwrap();
  }, [dispatch]);

  // Verify OTP and log in
  const login = useCallback(
    (email, otp) => {
      return dispatch(
        loginAdmin({ email, otp })
      ).unwrap();
    },
    [dispatch]
  );

  // Logout and revoke the backend session
  const logout = useCallback(() => {
    return dispatch(logoutAdmin()).unwrap();
  }, [dispatch]);

  // Clear authentication errors
  const resetError = useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  // Clear local authentication state
  const resetSession = useCallback(() => {
    dispatch(clearSession());
  }, [dispatch]);

  // Expose authentication state and functions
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