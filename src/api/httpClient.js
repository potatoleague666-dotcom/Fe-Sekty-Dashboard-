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

export async function post(path, body) {
  const token = (() => {
    try { return localStorage.getItem("fs-token"); } catch { return null; }
  })();
  let res;

  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "NETWORK_ERROR",
      "Network error. Please check your connection.",
      0
    );
  }

  let json = null;

  try {
    json = await res.json();
  } catch {
    // Empty or non-JSON response.
  }

  if (!res.ok || json?.success === false) {
    const err = json?.error || {};

    throw new ApiError(
      err.code || "UNKNOWN_ERROR",
      err.message || "Something went wrong. Please try again.",
      res.status
    );
  }

  return json?.data ?? json;
}