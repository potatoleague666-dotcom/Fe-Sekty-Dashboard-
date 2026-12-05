import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { register } from "../api/authApi";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cleanPhone = (v) => v.replace(/[\s-]/g, "");

export default function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((f) => ({ ...f, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setError("");
    setSuccess("");
  };

  const validateForm = () => {
    const errors = {};

    if (!form.fullName.trim()) {
      errors.fullName = "Full name is required";
    }

    if (!form.email.trim()) {
      errors.email = "Email is required";
    } else if (!emailRegex.test(form.email.trim())) {
      errors.email = "Please enter a valid email address";
    }

    if (!form.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^\+?\d{8,15}$/.test(cleanPhone(form.phone))) {
      errors.phone = "Please enter a valid phone number";
    }

    // Same rules as the Change Password page.
    if (!form.password) {
      errors.password = "Password is required";
    } else if (
      form.password.length < 8 ||
      !/[A-Z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      errors.password =
        "At least 8 characters, one uppercase letter and one number";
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
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: cleanPhone(form.phone),
        password: form.password,
      });

      setSuccess("Your account has been created successfully. Redirecting to Sign In...");
      window.setTimeout(() => navigate("/signin", { replace: true }), 900);
    } catch (err) {
      if (err.code === "INVALID_INPUT") {
        setError("Please check your information and try again.");
      } else if (err.code === "EMAIL_ALREADY_EXISTS") {
        setFieldErrors((prev) => ({
          ...prev,
          email: "This email is already registered",
        }));
      } else if (err.code === "PHONE_ALREADY_EXISTS") {
        setFieldErrors((prev) => ({
          ...prev,
          phone: "This phone number is already registered",
        }));
      } else if (err.code === "TOO_MANY_REQUESTS") {
        setError("Too many attempts. Please try again later.");
      } else if (err.code === "NETWORK_ERROR") {
        setError("Network error. Please check your connection.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout onSubmit={handleSubmit}>
      <h1 className="title">Create Account</h1>
      <p className="subtitle">Sign up to start your journey with FE SEKTY</p>

      <Field
        id="fullName"
        name="fullName"
        label="Full Name"
        value={form.fullName}
        onChange={handleChange}
        placeholder="Enter your full name"
        autoComplete="name"
        error={fieldErrors.fullName}
      />

      <Field
        id="email"
        name="email"
        label="Email Address"
        type="email"
        value={form.email}
        onChange={handleChange}
        placeholder="Enter your email"
        autoComplete="email"
        error={fieldErrors.email}
      />

      <Field
        id="phone"
        name="phone"
        label="Phone Number"
        type="tel"
        value={form.phone}
        onChange={handleChange}
        placeholder="Enter your phone number"
        autoComplete="tel"
        error={fieldErrors.phone}
      />

      <Field
        id="password"
        name="password"
        label="Password"
        type="password"
        isPassword
        value={form.password}
        onChange={handleChange}
        placeholder="Create a password"
        autoComplete="new-password"
        error={fieldErrors.password}
      />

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
        {loading ? "Creating Account..." : "Create Account"}
      </button>

      <p className="signup">
        Already have an account? <Link to="/signin">Login</Link>
      </p>
    </AuthLayout>
  );
}