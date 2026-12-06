import { Navigate, Route, Routes } from "react-router-dom";
import "./dashboard.css";
import Layout from "./components/Layout";
import DataPage from "./components/DataPage";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

const DATA_PAGES = [
  "riders", "drivers", "applications", "requests", "complaints",
  "rides", "routes", "notifications", "reviews", "emergencies", "admin", "audit",
];

export default function DashboardRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          {DATA_PAGES.map((name) => (
            <Route
              key={name}
              path={name}
              element={<DataPage key={name} name={name} />}
            />
          ))}
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>
      <Route path="login" element={<Navigate to="/signin" replace />} />
      <Route path="*" element={<Navigate to="/signin" replace />} />
    </Routes>
  );
}
