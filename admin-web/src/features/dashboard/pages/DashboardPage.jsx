import {
  ShieldCheck,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import toast from "react-hot-toast";

import Button from "../../../components/ui/Button";
import useAuth from "../../auth/hooks/useAuth";
import { getErrorMessage } from "../../../utils/errorHandler";

const DashboardPage = () => {
  // Retrieve authenticated admin details from Redux
  const { admin, logout, loading } = useAuth();

  // Handle admin logout
  const handleLogout = async () => {
    if (loading) return;

    try {
      const response = await logout();

      toast.success(
        response.message || "Logout successful"
      );

      // ProtectedRoute automatically redirects to login
      // when the Redux admin state becomes null
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : getErrorMessage(error)
      );
    }
  };

  return (
    <div className="min-h-dvh bg-background">

      {/* Temporary dashboard header */}
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center
                        justify-between gap-4 px-6 py-4">

          {/* Application branding */}
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary p-2 text-white">
              <ShieldCheck size={24} aria-hidden="true" />
            </div>

            <span className="text-xl font-bold text-primary">
              Dara Nexus
            </span>
          </div>

          {/* Logout button */}
          <Button
            variant="outline"
            loading={loading}
            onClick={handleLogout}
          >
            {!loading && (
              <LogOut size={18} aria-hidden="true" />
            )}

            {loading ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </header>

      {/* Dashboard content */}
      <main className="mx-auto max-w-7xl px-6 py-8">

        <h1 className="text-3xl font-bold text-text-primary">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-sm text-text-secondary">
          University Question Paper Distribution System
        </p>

        {/* Authentication information */}
        <section className="mt-8 max-w-xl rounded-xl
                            border border-border bg-surface
                            p-6 shadow-sm">

          <div className="flex items-center gap-4">
            <div className="rounded-full bg-success/10
                            p-3 text-success">
              <ShieldCheck size={28} aria-hidden="true" />
            </div>

            <div>
              <h2 className="font-semibold text-text-primary">
                Authentication successful
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                You are securely signed in.
              </p>
            </div>
          </div>

          {/* Admin session details */}
          <dl className="mt-6 space-y-5
                         border-t border-border pt-6">

            <div>
              <dt className="text-xs text-text-secondary">
                Admin email
              </dt>

              <dd className="mt-1 break-all text-sm font-medium">
                {admin?.email}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-text-secondary">
                Role
              </dt>

              <dd className="mt-1 text-sm font-medium">
                {admin?.role}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-text-secondary">
                Session expires at
              </dt>

              <dd className="mt-1 text-sm font-medium">
                {admin?.expiresAt
                  ? new Date(admin.expiresAt).toLocaleString()
                  : "Not available"}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-text-secondary">
                Session status
              </dt>

              <dd className="mt-1 flex items-center gap-2
                             text-sm font-medium text-success">
                <span className="h-2 w-2 rounded-full bg-success" />
                Signed in
              </dd>
            </div>
          </dl>
        </section>

        {/* Temporary placeholder for upcoming modules */}
        <section className="mt-6 rounded-xl border
                            border-dashed border-border
                            bg-surface p-10 text-center">

          <LayoutDashboard
            size={40}
            className="mx-auto text-text-secondary"
            aria-hidden="true"
          />

          <h2 className="mt-4 font-semibold text-text-primary">
            Dashboard modules coming soon
          </h2>

          <p className="mt-2 text-sm text-text-secondary">
            College management, exam management
            and live monitoring.
          </p>
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;