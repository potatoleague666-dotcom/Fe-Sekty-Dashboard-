# FE SEKTY — Full Application (Authentication + Admin Dashboard)

This project combines the FE SEKTY authentication screens and admin dashboard in one React/Vite app.

## Run
```bash
npm install
npm run dev
```
Open the local Vite URL.

## Routes
- `/signin` — sign in
- `/signup` — create account
- `/forgot-password` — password recovery
- `/password-recovery`, `/enter-code`, `/change-password`, `/password-changed`
- `/` — protected admin dashboard
- Dashboard sections: `/riders`, `/drivers`, `/applications`, `/requests`, `/complaints`, `/rides`, `/routes`, `/reports`, `/reviews`, `/admin`, `/audit`, `/settings`

## How the connection works
- Successful sign-in saves the returned `token` or `accessToken` in `localStorage` under `fs-token`.
- The dashboard's protected route checks that same `fs-token`.
- Dashboard API requests send that token as a Bearer token.
- Signing out / expired sessions clear the same token and return to `/signin`.
- Sign Up returns the user to Sign In after successful registration.

## Demo mode
In development, `VITE_USE_MOCK=true` uses the built-in mock auth and recovery APIs. A successful demo sign-in accepts any syntactically valid email and a non-empty password, then opens the dashboard. This does not create a real server session or send real emails. Dashboard data still uses the dashboard's existing data/API behavior.

## Real backend
Set `VITE_USE_MOCK=false` and configure `VITE_API_URL` to the backend API base. Both authentication and dashboard API clients use this same base URL. The backend must implement the endpoints described in `docs/API_CONTRACT_Auth.md`, `docs/API_CONTRACT.md`, and `docs_dashboard/openapi.yaml`, and allow CORS from the frontend origin.
