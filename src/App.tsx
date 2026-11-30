import { Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import WarehouseMapPage from "./pages/WarehouseMapPage";
import ShuttleStatusPage from "./pages/ShuttleStatusPage";
import AuditorDashboardPage from "./pages/AuditorDashboardPage";
import AdminUsersPage from "./pages/AdminUsersPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<WarehouseMapPage />} />
        <Route path="shuttle" element={<ShuttleStatusPage />} />

        <Route
          path="dashboard"
          element={
            <ProtectedRoute allowedRoles={["AUDITOR", "ADMIN"]}>
              <AuditorDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<LoginPage />} />
    </Routes>
  );
}
