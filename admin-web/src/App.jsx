import { useEffect, useRef } from "react";
import { Toaster } from "react-hot-toast";

import AppRoutes from "./routes/AppRoutes";
import useAuth from "./features/auth/hooks/useAuth";
import useSessionExpiry from "./features/auth/hooks/useSessionExpiry";

const App = () => {
  // Retrieve session verification function
  const { verifySession } = useAuth();

  // Monitor admin session expiration globally
  useSessionExpiry();

  // Prevent duplicate initial session verification
  const sessionChecked = useRef(false);

  // Verify the existing session when the application starts
  useEffect(() => {
    if (sessionChecked.current) return;

    sessionChecked.current = true;

    verifySession().catch(() => {
      // Session errors are managed by Redux
      // LoginPage and ProtectedRoute display retry options
    });
  }, [verifySession]);

  return (
    <>
      {/* Application routes */}
      <AppRoutes />

      {/* Global toast notification configuration */}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 4000,

          style: {
            background: "#ffffff",
            color: "#17243b",
            border: "1px solid #d4dce8",
            borderRadius: "10px",
            padding: "12px 16px",
            fontSize: "14px",
            maxWidth: "400px",
          },

          success: {
            duration: 3000,
            iconTheme: {
              primary: "#16a34a",
              secondary: "#ffffff",
            },
          },

          error: {
            duration: 5000,
            iconTheme: {
              primary: "#dc2626",
              secondary: "#ffffff",
            },
          },
        }}
      />
    </>
  );
};

export default App;