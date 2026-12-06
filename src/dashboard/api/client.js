// src/dashboard/api/client.js

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

const TOKEN_KEY = "fs-token";
const REFRESH_KEY = "fs-refresh-token";
const CLIENT_ID = import.meta.env.VITE_OIDC_CLIENT_ID || "FeSekty_Mobile";
const API_ORIGIN = API_URL.endsWith("/api/v1") ? API_URL.slice(0, -7) : API_URL;

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token, refreshToken) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
      if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_KEY);
    }
  } catch {
    // Storage unavailable
  }
};

const refreshSession = async () => {
  const refreshToken = (() => {
    try { return localStorage.getItem(REFRESH_KEY); } catch { return null; }
  })();
  if (!refreshToken) return false;

  try {
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: CLIENT_ID,
      refresh_token: refreshToken,
      scope: "openid profile email roles offline_access FeSekty",
    });
    const response = await fetch(`${API_ORIGIN}/connect/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) throw new Error("Refresh failed");
    const tokens = await response.json();
    if (!tokens?.access_token) throw new Error("Refresh response has no access token");
    setToken(tokens.access_token, tokens.refresh_token);
    return true;
  } catch {
    setToken(null);
    return false;
  }
};

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || `Request failed (${status})`);
    this.name = "ApiError";
    this.status = status;
    this.code = body?.code;
    this.fields = body?.fields;
  }
}

const buildQuery = (params = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== "" &&
      value !== "all"
    ) {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

async function request(method, path, options = {}) {
  const { params, body, form } = options;
  const url = `${API_URL}${path}${buildQuery(params)}`;

  const send = async () => {
    const headers = {};
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    return fetch(url, {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  };

  let response;
  try {
    response = await send();
  } catch {
    throw new Error("Cannot connect to the Fe Sekty backend. Check that it is running and VITE_API_URL points to it.");
  }

  if (response.status === 401 && path !== "/auth/login" && path !== "/auth/logout") {
    const refreshed = await refreshSession();
    if (refreshed) {
      try { response = await send(); }
      catch { throw new Error("Cannot connect to the Fe Sekty backend."); }
    }
    if (!refreshed || response.status === 401) {
      setToken(null);
      window.dispatchEvent(new Event("auth:expired"));
    }
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data);
  return data;
}

const get = (path, params) =>
  request("GET", path, { params });

const post = (path, body) =>
  request("POST", path, { body });

const put = (path, body) =>
  request("PUT", path, { body });

const patch = (path, body) =>
  request("PATCH", path, { body });

const del = (path) =>
  request("DELETE", path);

// API services
export const api = {
  auth: {
    login: async (email, password) => {
      const response = await post("/auth/login", {
        email,
        password,
      });

      // According to docs/openapi.yaml, the response contains "token"
      const token = response?.token || response?.accessToken || response?.data?.token || response?.data?.accessToken;
      const refreshToken = response?.refreshToken || response?.data?.refreshToken;
      if (token) setToken(token, refreshToken);

      return response;
    },

    logout: async () => {
      try {
        await post("/auth/logout");
      } finally {
        setToken(null);
      }
    },

    me: async () => {
      const response = await get("/auth/me");
      return response?.data ?? response;
    },

    // University-member authentication is handled by Microsoft Entra ID.
    // The backend owns the OIDC flow and validates the university tenant/domain.
    startUniversityLogin: () => {
      window.location.assign(`${API_URL}/auth/microsoft`);
    },

    changePassword: (newPassword, currentPassword) =>
      post("/auth/change-password", {
        newPassword,
        currentPassword,
      }),
  },

  dashboard: {
    summary: () => get("/dashboard/summary"),

    ridesOverview: (range) =>
      get("/dashboard/rides-overview", { range }),
  },

  riders: {
    list: (params) => get("/riders", params),
    get: (id) => get(`/riders/${id}`),
    ban: (id, reason) =>
      post(`/riders/${id}/ban`, { reason }),
    activate: (id) =>
      post(`/riders/${id}/activate`),
    verifyStudent: (id) => post(`/riders/${id}/verify-student`),
  },

  drivers: {
    list: (params) => get("/drivers", params),
    get: (id) => get(`/drivers/${id}`),
    ban: (id, reason) =>
      post(`/drivers/${id}/ban`, { reason }),
    activate: (id) =>
      post(`/drivers/${id}/activate`),
  },

  applications: {
    list: (params) => get("/role-applications", params),
    approve: (id) => post(`/role-applications/${id}/approve`),
    reject: (id, reason) => post(`/role-applications/${id}/reject`, { reason }),
  },

  requests: {
    list: (params) => get("/requests", params),
    get: (id) => get(`/requests/${id}`),
    assign: (id, driverId) =>
      post(`/requests/${id}/assign`, { driverId }),
    approve: (id) => post(`/requests/${id}/approve`),
    reject: (id, reason) => post(`/requests/${id}/reject`, { reason }),
  },

  complaints: {
    list: (params) => get("/complaints", params),
    get: (id) => get(`/complaints/${id}`),
    resolve: (id) =>
      post(`/complaints/${id}/resolve`),
  },

  rides: {
    list: (params) => get("/rides", params),
    get: (id) => get(`/rides/${id}`),
    cancel: (id) =>
      post(`/rides/${id}/cancel`),
  },

  routes: {
    list: (params) => get("/routes", params),
    get: (id) => get(`/routes/${id}`),
    create: (data) => post("/routes", data),
    update: (id, data) =>
      patch(`/routes/${id}`, data),
    activate: (id) =>
      post(`/routes/${id}/activate`),
    deactivate: (id) => post(`/routes/${id}/deactivate`),
  },

  notifications: {
    list: (params) => get("/notifications", params),
    markRead: (id) =>
      post(`/notifications/${id}/read`),
    markAllRead: () =>
      post("/notifications/read-all"),
  },

  reviews: {
    list: (params) => get("/reviews", params),
    toggleFlag: (id) =>
      post(`/reviews/${id}/flag`),
  },

  admins: {
    list: (params) => get("/admins", params),
    create: (data) => post("/admins", data),
    update: (id, data) =>
      patch(`/admins/${id}`, data),
    remove: (id) =>
      del(`/admins/${id}`),
  },

  audit: {
    list: (params) => get("/audit-log", params),
  },

  emergencies: {
    list: (params) => get("/emergencies", params),
    resolve: (id, reason) => post(`/emergencies/${id}/resolve`, { reason }),
  },

  reports: {
    overview: (range) =>
      get("/reports/overview", { range }),
  },

  settings: {
    get: () => get("/settings"),
    save: (data) => put("/settings", data),

    uploadPhoto: (file) => {
      const form = new FormData();
      form.append("file", file);

      return request("PUT", "/settings/photo", {
        form,
      });
    },
  },
};

export default api;