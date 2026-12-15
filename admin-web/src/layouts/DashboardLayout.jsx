import { useEffect, useRef, useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/navigation/Sidebar";
import Header from "../components/navigation/Header";

const DashboardLayout = () => {
  // Control mobile sidebar visibility
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Reference to the native mobile sidebar dialog
  const sidebarDialogRef = useRef(null);

  // Open mobile sidebar
  const openSidebar = () => {
    setSidebarOpen(true);
  };

  // Close mobile sidebar
  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // Synchronize dialog visibility with React state
  useEffect(() => {
    const dialog = sidebarDialogRef.current;

    if (!dialog) return;

    if (sidebarOpen && !dialog.open) {
      dialog.showModal();
    } else if (!sidebarOpen && dialog.open) {
      dialog.close();
    }
  }, [sidebarOpen]);

  // Close mobile sidebar when switching to desktop
  useEffect(() => {
    const desktopQuery = window.matchMedia(
      "(min-width: 1024px)"
    );

    const handleScreenChange = (event) => {
      if (event.matches) {
        setSidebarOpen(false);
      }
    };

    desktopQuery.addEventListener(
      "change",
      handleScreenChange
    );

    // Remove listener when layout unmounts
    return () => {
      desktopQuery.removeEventListener(
        "change",
        handleScreenChange
      );
    };
  }, []);

  return (
    <div className="flex h-dvh overflow-hidden bg-background">

      {/* Desktop sidebar */}
      <div className="hidden shrink-0 lg:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar drawer */}
      <dialog
        ref={sidebarDialogRef}
        aria-label="Admin navigation menu"
        onClose={closeSidebar}
        onClick={(event) => {
          // Close when clicking outside the sidebar
          if (event.target === event.currentTarget) {
            closeSidebar();
          }
        }}
        className="fixed inset-y-0 left-0 right-auto
        m-0 h-dvh max-h-none w-64 max-w-[85vw]
        border-0 bg-primary-dark p-0
        text-white backdrop:bg-black/50"
      >
        <div className="h-full overflow-hidden">
          <Sidebar onClose={closeSidebar} />
        </div>
      </dialog>

      {/* Main application section */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Common application header */}
        <Header
          onMenuClick={openSidebar}
          sidebarOpen={sidebarOpen}
        />

        {/* Dynamic module content */}
        <main
          id="main-content"
          className="min-h-0 flex-1 overflow-y-auto
          p-4 sm:p-6 lg:p-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;