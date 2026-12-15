import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "../features/auth/pages/LoginPage";
import CollegeListPage from "../features/colleges/pages/CollegeListPage";

import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>

      {/* Public route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected admin routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >

        {/* Default landing page */}
        <Route
          index
          element={<Navigate to="/colleges" replace />}
        />

        {/* Support existing dashboard redirect */}
        <Route
          path="dashboard"
          element={<Navigate to="/colleges" replace />}
        />

        {/* Module 2: College Management */}
        <Route
          path="colleges"
          element={<CollegeListPage />}
        />

      </Route>

      {/* Handle unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
};

export default AppRoutes;