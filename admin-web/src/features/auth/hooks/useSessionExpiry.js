import { useEffect } from "react";
import toast from "react-hot-toast";

import useAuth from "./useAuth";

// Custom hook to monitor admin session expiration
const useSessionExpiry = () => {
  const { admin, isAuthenticated, resetSession } = useAuth();

  useEffect(() => {
    // Do not monitor when the admin is not authenticated
    if (!isAuthenticated || !admin?.expiresAt) {
      return;
    }

    // Convert backend expiration date into milliseconds
    const expiresAt = new Date(admin.expiresAt).getTime();

    // Ignore invalid expiration timestamps
    if (!Number.isFinite(expiresAt)) {
      return;
    }

    let timeoutId;
    let sessionExpired = false;

    // Check whether the session has expired
    const checkExpiry = () => {
      if (sessionExpired) return;

      // Clear the previous timer
      clearTimeout(timeoutId);

      // Calculate remaining session duration
      const remainingTime = expiresAt - Date.now();

      if (remainingTime <= 0) {
        sessionExpired = true;

        // Clear authentication state from Redux
        resetSession();

        // Display session expiration notification
        toast.error("Your session has expired. Please log in again.", {
          id: "session-expired",
        });

        return;
      }

      // Schedule the next expiration check
      timeoutId = setTimeout(
        checkExpiry,
        Math.min(remainingTime, 2147483647)
      );
    };

    // Start monitoring session expiration
    checkExpiry();

    // Recheck when the browser window receives focus
    window.addEventListener("focus", checkExpiry);

    // Recheck when the browser tab becomes visible
    document.addEventListener("visibilitychange", checkExpiry);

    // Clean up timers and event listeners
    return () => {
      clearTimeout(timeoutId);

      window.removeEventListener("focus", checkExpiry);

      document.removeEventListener(
        "visibilitychange",
        checkExpiry
      );
    };
  }, [admin?.expiresAt, isAuthenticated, resetSession]);
};

export default useSessionExpiry;