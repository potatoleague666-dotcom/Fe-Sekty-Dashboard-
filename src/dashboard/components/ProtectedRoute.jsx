import { useEffect, useState } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { api, getToken, setToken } from "../api/client";

export default function ProtectedRoute() {
  const navigate = useNavigate();
  const token = getToken();
  const [access, setAccess] = useState(token ? "checking" : "denied");

  useEffect(() => {
    let alive = true;

    const handleExpiredToken = () => {
      setToken(null);
      if (alive) setAccess("denied");
      navigate("/signin", { replace: true });
    };

    window.addEventListener("auth:expired", handleExpiredToken);

    if (!token) {
      setAccess("denied");
    } else {
      setAccess("checking");
      api.auth.me()
        .then((user) => {
          if (!alive) return;
          const roles = Array.isArray(user?.roles) ? user.roles : [];
          const isAdmin = roles.some((role) =>
            ["admin", "superadmin"].includes(String(role).toLowerCase())
          );
          if (!isAdmin) {
            setToken(null);
            setAccess("denied");
            return;
          }
          setAccess("allowed");
        })
        .catch(() => {
          if (!alive) return;
          setToken(null);
          setAccess("denied");
        });
    }

    return () => {
      alive = false;
      window.removeEventListener("auth:expired", handleExpiredToken);
    };
  }, [navigate, token]);

  if (access === "checking") {
    return <div className="cd" role="status" style={{ margin: 24, padding: 20 }}>Checking administrator access…</div>;
  }

  if (access !== "allowed") {
    return <Navigate to="/signin" replace />;
  }

  return <Outlet />;
}
