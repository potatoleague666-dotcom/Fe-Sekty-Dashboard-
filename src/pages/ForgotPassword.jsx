import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard/AuthCard";
import Button from "../components/Button";
import { checkEmail } from "../api/authApi"; // [API]

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [showError, setShowError] = useState(false);
  const [loading, setLoading] = useState(false); // [API]
  const [errorMessage, setErrorMessage] = useState("The email you entered is invalid."); // [API]

  const navigate = useNavigate();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSubmit = async (e) => { // [API] async
    e.preventDefault();

    if (!emailRegex.test(email)) {
      setErrorMessage("The email you entered is invalid."); // [API]
      setShowError(true);
      return;
    }

    setShowError(false);

    // [API] POST /auth/password/check-email
    setLoading(true);
    try {
      const { maskedEmail } = await checkEmail({ email });
      navigate("/password-recovery", { state: { email, maskedEmail } });
    } catch (err) {
      setErrorMessage(
        err.code === "EMAIL_NOT_FOUND" ? "No account found with this email." : err.message
      );
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Forgot Password?"
      subtitle="Enter your email address and we’ll help you reset your password"
    >
      <form onSubmit={handleSubmit}>
        <div className="mb-5 text-left">
          <label className="mb-2 block text-base text-[#1c1c1a]">
            Email Address
          </label>

          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setShowError(false);
            }}
            className={`h-[60px] w-full rounded-[14px] border-2 bg-field px-5 text-lg outline-none focus:border-brand ${
              showError ? "border-red-500" : "border-transparent"
            }`}
          />

          {showError && (
            <div className="mt-2 flex items-center gap-2 text-[#F5223D]">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F5223D] text-xs font-bold text-white">
                !
              </span>

              <p className="text-base">
                {errorMessage}
              </p>
            </div>
          )}
        </div>

        <Button type="submit" disabled={loading}>Continue</Button>
      </form>

      <p className="my-5 text-base text-muted">
        Remember your password?{" "}
        <Link to="/signin" className="font-bold text-brand-dark">
          Sign In
        </Link>
      </p>
    </AuthCard>
  );
}