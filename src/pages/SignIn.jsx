import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { login } from "../api/authApi";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const errors = {};

    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!emailRegex.test(email.trim())) {
      errors.email = "Please enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setSuccess("");
    if (!validateForm()) return;

    setLoading(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      setSuccess("Signed in successfully. Opening dashboard...");
      navigate("/", { replace: true });
    } catch (err) {
      if (
        err.status === 401 ||
        err.code === "INVALID_CREDENTIALS" ||
        err.code === "ACCOUNT_NOT_FOUND"
      ) {
        setError("Invalid email or password");
      } else if (err.code === "ACCOUNT_DISABLED") {
        setError("This account is disabled. Please contact support.");
      } else if (err.code === "DASHBOARD_ACCESS_DENIED") {
        setError("This account is a student account. Only administrators can sign in to the Dashboard.");
      } else if (err.code === "TOO_MANY_ATTEMPTS") {
        setError("Too many attempts. Please try again later.");
      } else if (err.code === "NETWORK_ERROR") {
        setError("Unable to connect. Please try again.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  return (
    <AuthLayout onSubmit={handleSubmit}>
      <h1 className="title">Welcome Back</h1>
      <p className="subtitle">Sign in to continue your journey with FE SEKTY</p>

      <Field
        id="email"
        name="email"
        label="Email Address"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setFieldErrors((prev) => ({ ...prev, email: "" }));
          clearMessages();
        }}
        placeholder="Enter your email"
        autoComplete="email"
        error={fieldErrors.email}
      />

      <Field
        id="password"
        name="password"
        label="Password"
        type="password"
        isPassword
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setFieldErrors((prev) => ({ ...prev, password: "" }));
          clearMessages();
        }}
        placeholder="Enter your password"
        autoComplete="current-password"
        error={fieldErrors.password}
      />

      <Link to="/forgot-password" className="forgot">
        Forgot Password?
      </Link>

      {error && (
        <p className="api-message api-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="api-message api-success" role="status">
          {success}
        </p>
      )}

      <button type="submit" className="btn" disabled={loading}>
        {loading ? "Signing In..." : "Sign In"}
      </button>

      <p className="signup">
        Don't have an account? <Link to="/signup">Sign Up</Link>
      </p>
    </AuthLayout>
  );
}