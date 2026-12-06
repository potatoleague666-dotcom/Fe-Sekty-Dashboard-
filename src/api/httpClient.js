// Shared HTTP client for all API requests.
// Expected success: { success: true, data: {...} }
// Expected error: { success: false, error: { code, message } }

const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

const API_ORIGIN = BASE_URL.endsWith("/api/v1") ? BASE_URL.slice(0, -7) : BASE_URL;
const CLIENT_ID = import.meta.env.VITE_OIDC_CLIENT_ID || "FeSekty_Mobile";

async function refreshAccessToken() {
  let refreshToken = null;
  try { refreshToken = localStorage.getItem("fs-refresh-token"); } catch {}
  if (!refreshToken) return false;

  try {
    const response = await fetch(`${API_ORIGIN}/connect/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: CLIENT_ID,
        refresh_token: refreshToken,
        scope: "openid profile email roles offline_access FeSekty",
      }),
    });
    if (!response.ok) return false;
    const tokens = await response.json();
    if (!tokens?.access_token) return false;
    localStorage.setItem("fs-token", tokens.access_token);
    if (tokens.refresh_token) localStorage.setItem("fs-refresh-token", tokens.refresh_token);
    return true;
  } catch {
    return false;
  }
}

export async function post(path, body) {
  const send = () => {
    let token = null;
    try { token = localStorage.getItem("fs-token"); } catch {}
    return fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  };

  let res;
  try {
    res = await send();
    if (res.status === 401 && path !== "/auth/login" && path !== "/auth/register") {
      const refreshed = await refreshAccessToken();
      if (refreshed) res = await send();
      if (!refreshed || res.status === 401) {
        try {
          localStorage.removeItem("fs-token");
          localStorage.removeItem("fs-refresh-token");
        } catch {}
        window.dispatchEvent(new Event("auth:expired"));
      }
    }
  } catch {
    throw new ApiError(
      "NETWORK_ERROR",
      "Network error. Please check your connection.",
      0
    );
  }

  let json = null;
  try { json = await res.json(); } catch {}

  if (!res.ok || json?.success === false) {
    const err = json?.error || json || {};
    throw new ApiError(
      err.code || "UNKNOWN_ERROR",
      err.message || "Something went wrong. Please try again.",
      res.status
    );
  }

  return json?.data ?? json;
}