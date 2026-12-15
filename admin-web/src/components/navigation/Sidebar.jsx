import { NavLink } from "react-router-dom";
import {
  ShieldCheck,
  ChevronRight,
  UserRound,
  X,
} from "lucide-react";

import { ADMIN_NAVIGATION } from "../../config/navigation";
import useAuth from "../../features/auth/hooks/useAuth";

const Sidebar = ({ onClose }) => {
  // Retrieve authenticated admin details from Redux
  const { admin } = useAuth();

  return (
    <aside
      className="flex h-full w-64 shrink-0 flex-col
      bg-primary-dark text-white"
    >
      {/* Brand section */}
      <div className="flex h-20 shrink-0 items-center
        justify-between border-b border-white/10 px-5"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center
            justify-center rounded-lg bg-white/10"
          >
            <ShieldCheck size={24} />
          </div>

          <div>
            <h1 className="text-lg font-semibold">
              Dara Nexus
            </h1>

            <p className="text-xs text-slate-400">
              University Admin
            </p>
          </div>
        </div>

        {/* Mobile sidebar close button */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-md p-1.5 text-slate-400
            hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation section */}
      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto px-3 py-6"
      >
        <p className="mb-3 px-3 text-xs font-medium
          tracking-wider text-slate-400"
        >
          MANAGEMENT
        </p>

        <ul className="space-y-1">
          {ADMIN_NAVIGATION.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg
                    px-3 py-3 text-sm font-medium
                    transition-colors
                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-white
                    ${
                      isActive
                        ? "bg-primary text-white"
                        : "text-slate-400 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={20}
                        className="shrink-0"
                        aria-hidden="true"
                      />

                      <span className="flex-1">
                        {item.label}
                      </span>

                      {isActive && (
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Admin profile section */}
      <div className="shrink-0 border-t
        border-white/10 p-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0
            items-center justify-center rounded-full
            bg-white/10"
          >
            <UserRound size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">
              Administrator
            </p>

            <p
              title={admin?.email}
              className="truncate text-xs text-slate-400"
            >
              {admin?.email || "Admin account"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;