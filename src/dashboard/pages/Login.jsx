import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { p } from "../config";
import { api } from "../api/client";
import logo from "../assets/logo.png";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!email || !email.includes("@")) {
      setMsg("Enter a valid email.");
      return;
    }

    if (!password || password.length < 4) {
      setMsg("Password must be at least 4 characters.");
      return;
    }

    try {
      setLoading(true);

      await api.auth.login(email, password);

      navigate(p("/"), { replace: true });
    } catch (error) {
      setMsg(
        error.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "grid",
        placeItems: "center",
        minHeight: "100vh",
        background: "#F4F1EA",
        fontFamily: "Inter,sans-serif",
        color: "#123D2E",
      }}
    >
      <form
        className="cd"
        onSubmit={submit}
        style={{
          width: 360,
          padding: 30,
          textAlign: "center",
        }}
      >
        <img
          src={logo}
          alt="Shorouk Academy"
          style={{ width: 80 }}
        />

        <h1 style={{ margin: "8px 0 2px" }}>
          FE SEKTY
        </h1>

        <div className="sx">
          ONE ROUTE . ONE RIDE
        </div>

        <label className="fl" style={{ textAlign: "left" }}>
          Email

          <input
            type="email"
            placeholder="admin@fesekty.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label className="fl" style={{ textAlign: "left" }}>
          Password

          <input
            type="password"
            placeholder="••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        <div
          className="sm"
          style={{
            color: "#B53030",
            minHeight: 18,
            margin: "10px 0",
          }}
        >
          {msg}
        </div>

        <button
          className="bt"
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            opacity: loading ? 0.7 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </div>
  );
}