# FE SEKTY Admin API Contract

This document is the backend handoff companion to `openapi.yaml`. The OpenAPI file is the canonical machine-readable specification; this file summarizes integration conventions and the data shapes expected by the current dashboard.

## Base URL and environment

- Frontend environment variable: `VITE_API_URL`
- Local default: `http://localhost:3000/api/v1`
- All protected endpoints require `Authorization: Bearer <JWT>`.
- Send and receive JSON unless an endpoint explicitly uses `multipart/form-data`.
- Dates should be ISO-8601 UTC strings; the frontend formats dates for display.

## Standard list contract

List endpoints accept `page`, `pageSize`, `q`, `status`, and `sort` where documented. A successful list response should use:

```json
{
  "data": [],
  "page": 1,
  "pageSize": 20,
  "total": 0,
  "stats": {}
}
```

`stats` is optional and contains page-specific aggregate counts. The backend should validate pagination and filtering parameters and return stable ordering.

## Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Authenticate dashboard admin and return access token/profile |
| GET | `/auth/microsoft` | Start Microsoft Entra ID (OIDC) sign-in for university members |
| GET | `/auth/microsoft/callback` | Validate Microsoft authorization response and issue the app session |
| POST | `/auth/logout` | Invalidate current token |
| GET | `/auth/me` | Return authenticated account and role |
| POST | `/auth/change-password` | Change authenticated admin password |

Admin login request: `{ "email": "admin@example.com", "password": "..." }`.
University members (Riders and Drivers) sign in with their university Microsoft 365 account; do not require a Gmail/Google account. The backend must use Microsoft Entra ID authorization-code flow with PKCE, validate issuer, audience, signature, state and nonce, and enforce the configured university tenant and/or verified university email domains. Never trust a client-supplied email address as proof of university membership. Store tenant/client configuration in backend environment variables; do not ship client secrets in the frontend.

The Microsoft callback must look up the member's approved application and grant only the role approved by an admin (`rider` or `driver`). A pending or rejected application must not create an active role session. An approved Driver receives Driver access; an approved Rider receives Rider access. Role authorization must be enforced by the backend on every protected endpoint.

## Main resources

| Resource | Endpoints | Expected operations |
|---|---|---|
| Dashboard | `GET /dashboard/summary`, `GET /dashboard/rides-overview?range=week\|month\|year` | KPIs and chart series |
| Role applications | `GET /role-applications`, `POST /role-applications/{id}/approve`, `POST /role-applications/{id}/reject` | Review applications; approval atomically creates/activates the requested Rider or Driver account and grants that role |
| Riders | `GET /riders`, `GET /riders/{id}`, `POST /riders/{id}/ban`, `POST /riders/{id}/activate` | List, inspect, ban, activate; no manual creation |
| Drivers | `GET /drivers`, `GET /drivers/{id}`, `POST /drivers/{id}/ban`, `POST /drivers/{id}/activate` | List, inspect, ban, activate; no manual creation |
| Requests | `GET /requests`, `GET /requests/{id}`, `POST /requests/{id}/assign` | List, inspect, assign driver |
| Complaints | `GET /complaints`, `GET /complaints/{id}`, `POST /complaints/{id}/resolve` | List, inspect, resolve |
| Rides | `GET /rides`, `GET /rides/{id}`, `POST /rides/{id}/cancel` | List, inspect, cancel |
| Routes | `GET/POST /routes`, `GET/PATCH /routes/{id}`, `POST /routes/{id}/activate` | List, create, edit, activate |
| Notifications | `GET /notifications`, `POST /notifications/{id}/read`, `POST /notifications/read-all` | List and mark read |
| Reviews | `GET /reviews`, `POST /reviews/{id}/flag` | List and flag review |
| Admins | `GET/POST /admins`, `PATCH /admins/{id}`, `DELETE /admins/{id}` | Manage admin accounts |
| Audit | `GET /audit-log` | Read-only audit trail |
| Reports | `GET /reports/overview?range=...` | Aggregated reporting data |
| Settings | `GET/PUT /settings`, `PUT /settings/photo` | Admin preferences and profile photo |

Exact request/response schemas, parameters, status codes, and shared error schemas are defined in `openapi.yaml` and should be treated as authoritative.

## Error format

Use consistent HTTP status codes and return validation details for invalid input. Recommended shape:

```json
{
  "message": "Validation failed",
  "errors": { "email": ["A valid email is required"] }
}
```

Recommended status codes: `400` malformed request, `401` unauthenticated, `403` forbidden, `404` resource not found, `409` conflict, `422` validation error, and `500` unexpected server error.

## Database and backend responsibilities

- Generate resource IDs on the server; do not trust IDs supplied by the browser for create operations.
- A role-application approval must atomically mark the application approved, create/activate the matching Rider or Driver account, and grant exactly the requested role. Rejection must not create an account or grant access.
- Enforce unique admin emails and any business-specific unique identifiers (student ID, driver license, vehicle plate) at database level.
- Persist status changes and write corresponding audit-log entries transactionally.
- Store profile photos in object/file storage and persist their URL or storage key; do not store browser object URLs.
- Apply authorization by role on every protected endpoint, not only by hiding frontend controls.
- Validate all fields server-side and return the canonical updated resource after mutations.
- Use database transactions for multi-step operations such as assigning a driver to a request.

## Frontend integration note

The current dashboard includes demo/sample data in `src/dashboard/data/sampleData.js`. A backend integration should replace those local data mutations with calls through `src/dashboard/api/client.js`; the visual UI state alone is not a database write. The `.env` file configures the API base URL and must remain local (it is ignored by Git).
