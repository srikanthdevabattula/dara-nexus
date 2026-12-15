import { useLocation } from "react-router-dom";
import { Menu, LogOut } from "lucide-react";
import toast from "react-hot-toast";

import Button from "../ui/Button";
import useAuth from "../../features/auth/hooks/useAuth";
import { ADMIN_NAVIGATION } from "../../config/navigation";
import { getErrorMessage } from "../../utils/errorHandler";

const Header = ({ onMenuClick, sidebarOpen = false }) => {
  // Retrieve logout function and loading state
  const { logout, loading } = useAuth();

  // Retrieve the current route
  const { pathname } = useLocation();

  // Identify the active navigation item
  const activeItem = ADMIN_NAVIGATION.find(
    (item) =>
      pathname === item.path ||
      pathname.startsWith(`${item.path}/`)
  );

  // Determine the current page title
  const pageTitle = activeItem?.label || "Admin Portal";

  // Handle secure admin logout
  const handleLogout = async () => {
    if (loading) return;

    try {
      // Invalidate the backend session
      const response = await logout();

      // Display success notification
      toast.success(
        response?.message || "Logged out successfully"
      );

      // ProtectedRoute automatically redirects to login
    } catch (error) {
      // Display logout failure without clearing the session
      toast.error(
        typeof error === "string"
          ? error
          : getErrorMessage(error, "Unable to log out.")
      );
    }
  };

  return (
    <header
      className="flex h-20 shrink-0 items-center
      justify-between gap-4 border-b border-border
      bg-surface px-4 sm:px-6"
    >
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile sidebar toggle */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={sidebarOpen}
          className="shrink-0 rounded-lg p-2
          text-text-secondary transition-colors
          hover:bg-background hover:text-primary
          focus-visible:outline-2
          focus-visible:outline-primary lg:hidden"
        >
          <Menu size={24} />
        </button>

        {/* Dynamic page title */}
        <div className="min-w-0">
          <h2
            className="truncate text-lg font-semibold
            text-text-primary"
          >
            {pageTitle}
          </h2>

          <p
            className="hidden text-xs
            text-text-secondary sm:block"
          >
            University Admin Portal
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-3">

        {/* Logout button */}
        <Button
          variant="outline"
          onClick={handleLogout}
          loading={loading}
          aria-label="Log out"
        >
          {!loading && (
            <LogOut size={18} aria-hidden="true" />
          )}

          <span>
            {loading ? "Logging out..." : "Logout"}
          </span>
        </Button>
      </div>
    </header>
  );
};

export default Header;