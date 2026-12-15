import { Navigate, Outlet } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

import useAuth from "../features/auth/hooks/useAuth";
import Loader from "../components/ui/Loader";
import Button from "../components/ui/Button";

const ProtectedRoute = ({ children }) => {
  // Retrieve authentication state from Redux
  const {
    admin,
    initializing,
    isAuthenticated,
    sessionError,
    verifySession,
  } = useAuth();

  // Wait until the initial session verification completes
  if (initializing) {
    return (
      <Loader
        fullScreen
        size="lg"
        message="Verifying your session..."
      />
    );
  }

  // Handle network or server errors during session verification
  if (sessionError) {
    return (
      <div className="flex min-h-dvh items-center
                      justify-center bg-background p-6">

        <div className="w-full max-w-md rounded-xl
                        border border-border bg-surface
                        p-8 text-center shadow-sm">

          <ShieldAlert
            size={40}
            className="mx-auto mb-4 text-primary"
            aria-hidden="true"
          />

          <h2 className="text-xl font-bold text-text-primary">
            Unable to verify session
          </h2>

          <p className="mt-3 text-sm text-text-secondary">
            {sessionError}
          </p>

          <Button
            fullWidth
            className="mt-6"
            onClick={async () => {
              try {
                await verifySession();
              } catch {
                // Redux updates sessionError automatically
              }
            }}
          >
            Try again
          </Button>
        </div>
      </div>
    );
  }

  // Redirect unauthenticated users to the login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Ensure the authenticated user has the ADMIN role
  if (admin?.role !== "ADMIN") {
    return (
      <div className="flex min-h-dvh flex-col items-center
                      justify-center gap-3 bg-background p-6">

        <ShieldAlert
          size={48}
          className="text-error"
          aria-hidden="true"
        />

        <h2 className="text-2xl font-bold">
          Access denied
        </h2>

        <p className="text-sm text-text-secondary">
          You do not have permission to access this portal.
        </p>
      </div>
    );
  }

  // Render wrapped element or nested protected child route
  return children ?? <Outlet />;
};

export default ProtectedRoute;
