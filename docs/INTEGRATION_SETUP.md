# Fe Sekty local integration setup

## Dashboard API

The dashboard integration branch now defaults to the ABP backend at:

`http://localhost:5000/api/v1`

Set `VITE_API_URL` in the Dashboard `.env.local` to override it, for example:

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_OIDC_CLIENT_ID=FeSekty_Mobile
VITE_USE_MOCK=false
```

Run the backend in Development mode on port 5000, then run the Dashboard with Vite (normally port 5173). The backend Development CORS configuration already includes localhost:5173.

## Authentication contract

The existing backend provides `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, and `GET /api/v1/auth/me`. Login returns an ABP/OpenIddict access token and refresh token inside the `data` envelope. The Dashboard API client stores both and refreshes the session once after a 401.

Mock authentication is disabled by default. It can only be enabled explicitly with `VITE_USE_MOCK=true`.

**Dashboard authorization is enforced on the backend**, not by hiding routes in React. Apply the companion backend patch `WebAuthController.cs` before using the dashboard login: it restricts this dashboard login endpoint to the `admin` or `superadmin` roles. Ordinary `AppUser` accounts must not be accepted as dashboard administrators.

## Current API coverage and blockers

The backend currently exposes mobile ping/register/profile and the web authentication controller. It does not yet contain persisted Fe Sekty business entities or the Dashboard endpoints for rides, drivers, role applications, complaints, routes, notifications, reviews, audit records, settings, or dashboard statistics.

The Dashboard pages still contain sample data and in-memory actions. Do not treat those pages as live database-backed functionality. The next backend implementation phase must add the domain model, EF Core mappings and migration, protected application services, and then replace each page's sample data with real API calls.

## Database configuration warning

The supplied backend archive has different SQL Server connection settings in Web and DbMigrator configuration. Confirm both point to the same disposable development database before running migrations. Never run DbMigrator against production or the only copy of the current database until a verified backup and schema comparison exist.

## Verification status

The changes in this branch are source changes only. A live login, token refresh, SQL Server integration, and Dashboard business-page test still need to be run in a configured .NET/SQL Server environment.
