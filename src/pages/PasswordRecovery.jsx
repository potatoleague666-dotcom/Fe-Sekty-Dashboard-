import { useState } from "react"; // [API]
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard/AuthCard";
import Button from "../components/Button";
import { sendCode } from "../api/authApi"; // [API]

const maskEmail = (email = "") => {
  const [name, domain] = email.split("@");
  if (!name || !domain) return "a***@mail.com";
  return `${name[0]}***@${domain}`;
};

export default function PasswordRecovery() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false); // [API]
  const [error, setError] = useState(""); // [API]

  // [API] nobody should land here without entering an email first
  if (!state?.email) return <Navigate to="/forgot-password" replace />;

  const handleSend = async () => { // [API] async
    if (loading) return;
    // [API] POST /auth/password/send-code
    setLoading(true);
    setError("");
    try {
      await sendCode({ email: state.email });
      navigate("/enter-code", { state });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Password Recovery" subtitle="We’ll send a verification code to your email address">
      <div className="mb-6 flex items-center gap-3.5 rounded-[14px] border-2 border-brand bg-mint-light px-5 py-4 text-left">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-mint">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#124739" strokeWidth="1.8">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M3 7l9 6 9-6" />
          </svg>
        </div>
        <div>
          <strong className="block text-lg">Your email address</strong>
          <span className="text-[15px] text-muted">{state.maskedEmail || maskEmail(state.email)}</span>
        </div>
      </div>
      {error && <p className="mb-4 text-base text-[#F5223D]">{error}</p>} {/* [API] */}
      <Button onClick={handleSend} disabled={loading}>Send Code</Button>
      <Link to="/signin" className="mt-6 block text-base font-bold text-brand-dark">
        Back to Sign In
      </Link>
    </AuthCard>
  );
}