import { useEffect } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { getToken, setToken } from "../api/client";
import { p } from "../config";

export default function ProtectedRoute() {
  const navigate = useNavigate();
  const token = getToken();

  useEffect(() => {
    const handleExpiredToken = () => {
      setToken(null);
      navigate("/signin", { replace: true });
    };

    window.addEventListener(
      "auth:expired",
      handleExpiredToken
    );

    return () => {
      window.removeEventListener(
        "auth:expired",
        handleExpiredToken
      );
    };
  }, [navigate]);

  if (!token) {
    return (
      <Navigate to="/signin" replace />
    );
  }

  return <Outlet />;
}