import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom"; // [API]
import AuthCard from "../components/AuthCard/AuthCard";
import PasswordInput from "../components/PasswordInput";
import Button from "../components/Button";
import { resetPassword } from "../api/authApi"; // [API]

export default function ChangePassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false); // [API]
  const [error, setError] = useState(""); // [API]
  const navigate = useNavigate();
  const { state } = useLocation(); // [API] holds resetToken from the verify step

  const rules = [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "One uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "One number", ok: /\d/.test(password) },
  ];
  const valid = rules.every((r) => r.ok) && password === confirm;

  // [API] nobody should land here without passing the verify step
  if (!state?.resetToken) return <Navigate to="/forgot-password" replace />;

  const handleSubmit = async (e) => { // [API] async
    e.preventDefault();
    if (!valid || loading) return;
    // [API] POST /auth/password/reset
    setLoading(true);
    setError("");
    try {
      await resetPassword({ resetToken: state.resetToken, newPassword: password });
      navigate("/password-changed", { replace: true }); // replace: back button can't return here
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Change Password" subtitle="Create a new password for your account">
      <form onSubmit={handleSubmit}>
        <PasswordInput label="New Password" placeholder="Enter new password" value={password} onChange={setPassword} />
        <PasswordInput label="Confirm Password" placeholder="Re-enter new password" value={confirm} onChange={setConfirm} />
        <ul className="mb-5 space-y-1.5 text-left text-[15px]">
          {rules.map((r) => (
            <li key={r.label} className={`flex items-center gap-3 ${r.ok ? "text-brand" : "text-muted"}`}>
              <span className={`h-2 w-2 rounded-full ${r.ok ? "bg-emerald-600" : "bg-[#b9b5a8]"}`} />
              {r.label}
            </li>
          ))}
        </ul>
        {error && <p className="mb-4 text-left text-base text-[#F5223D]">{error}</p>} {/* [API] */}
        <Button type="submit" disabled={!valid || loading}>Change Password</Button>
      </form>
    </AuthCard>
  );
}