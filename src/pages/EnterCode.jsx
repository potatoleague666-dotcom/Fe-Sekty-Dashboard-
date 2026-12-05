import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard/AuthCard";
import OtpInput from "../components/OtpInput";
import Button from "../components/Button";
import { sendCode, verifyCode } from "../api/authApi"; // [API]

const isValidCode = (c) => /^\d{4}$/.test(c);

export default function EnterCode() {
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(45);
  const [loading, setLoading] = useState(false); // [API]
  const [error, setError] = useState(""); // [API]
  const { state } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  // [API] nobody should land here without entering an email first
  if (!state?.email) return <Navigate to="/forgot-password" replace />;

  const time = `00:${String(seconds).padStart(2, "0")}`;

  const handleResend = async () => { // [API] async
    if (loading) return;
    // [API] POST /auth/password/send-code (same endpoint as "Send Code")
    setLoading(true);
    setError("");
    try {
      await sendCode({ email: state.email });
      setSeconds(45);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => { // [API] async
    if (!isValidCode(code) || loading) return;
    // [API] POST /auth/password/verify-code
    setLoading(true);
    setError("");
    try {
      const { resetToken } = await verifyCode({ email: state.email, code });
      navigate("/change-password", { state: { ...state, resetToken } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Enter the Code" subtitle="We sent a 4-digit verification code to your email">
      <OtpInput value={code} onChange={setCode} />
      {error && <p className="mt-4 text-base text-[#F5223D]">{error}</p>} {/* [API] */}
      <p className="my-5 text-base text-muted">
        Didn’t receive the code?{" "}
        {seconds > 0 ? (
          <>
            <b className="text-brand-dark">Resend</b> in {time}
          </>
        ) : (
          <button onClick={handleResend} disabled={loading} className="cursor-pointer font-bold text-brand-dark">
            Resend
          </button>
        )}
      </p>
      <Button onClick={handleVerify} disabled={!isValidCode(code) || loading}>Verify</Button>
    </AuthCard>
  );
}