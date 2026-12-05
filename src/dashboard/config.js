// URL prefix the dashboard is mounted under.
// Standalone app: "" (dashboard lives at "/").
// Inside another app, e.g. <Route path="/dashboard/*" ...>: "/dashboard"
export const BASE = "";
export const p = (path) => `${BASE}${path}`;
