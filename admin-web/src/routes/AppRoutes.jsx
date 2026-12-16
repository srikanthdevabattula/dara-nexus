import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import LoginPage from "../features/auth/pages/LoginPage";
import CollegeListPage from "../features/colleges/pages/CollegeListPage";
import ExamListPage from "../features/exams/pages/ExamListPage";

// Layout and route protection
import DashboardLayout from "../layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected admin routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>

          {/* Default dashboard redirect */}
          <Route
            index
            element={<Navigate to="/colleges" replace />}
          />

          <Route
            path="dashboard"
            element={<Navigate to="/colleges" replace />}
          />

          {/* Module 2 - College Management */}
          <Route
            path="colleges"
            element={<CollegeListPage />}
          />

          {/* Module 3 - Exam Management */}
          <Route
            path="exams"
            element={<ExamListPage />}
          />

        </Route>
      </Route>

      {/* Unknown route fallback */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
};

export default AppRoutes;