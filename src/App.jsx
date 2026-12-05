import { Navigate, Route, Routes } from "react-router-dom";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import PasswordRecovery from "./pages/PasswordRecovery";
import EnterCode from "./pages/EnterCode";
import ChangePassword from "./pages/ChangePassword";
import PasswordChanged from "./pages/PasswordChanged";
import DashboardRoutes from "./dashboard/DashboardRoutes";
import { LanguageProvider } from "./dashboard/i18n";
import "./styles/auth.css";

export default function App() {
  return (
    <LanguageProvider>
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/password-recovery" element={<PasswordRecovery />} />
        <Route path="/enter-code" element={<EnterCode />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/password-changed" element={<PasswordChanged />} />
        <Route path="/*" element={<DashboardRoutes />} />
      </Routes>
    </LanguageProvider>
  );
}
