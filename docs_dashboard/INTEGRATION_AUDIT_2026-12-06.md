# Fe Sekty Integration Audit — 2026-12-06

## Scope and evidence

This audit inspected the three supplied public repositories and the two SQL Server schema exports supplied with the task. It is a source-code/schema review only; no live SQL Server, running backend, Android emulator, or browser session was available, so no runtime integration test is claimed.

Repositories:
- Flutter: `potatoleague666-dotcom/Fe-Sekty`
- Dashboard: `potatoleague666-dotcom/Fe-Sekty-Dashboard-`
- ASP.NET Core / ABP backend: `ahmedshaddad00/FeSekty`

## Executive finding

The Dashboard is **not currently integrated** with the checked-in ABP backend. The Dashboard's API client targets a separate, undocumented-in-backend REST contract at `http://localhost:3000/api/v1`. The backend's documented mobile API is hosted on the ABP application (development guide: `http://localhost:5000`) and currently exposes only:
- `GET /api/mobile/v1/system/ping`
- `POST /api/mobile/v1/auth/register`
- `POST /connect/token` (OpenIddict token endpoint)
- `GET /api/mobile/v1/profile/me`

The backend source contains mobile ping, registration, and current-profile application services. The checked-in backend does not currently contain the Dashboard resources declared by the Dashboard's API contract (dashboard KPIs, riders, drivers, role applications, requests, complaints, rides, routes, notifications, reviews, admins, audit log, reports, and settings). The Dashboard's pages currently rely heavily on `src/dashboard/data/sampleData.js` and local React state, so UI actions do not persist to SQL Server.

## Repository findings

### Flutter app

- `lib/services/api_config.dart` targets the ABP development host on port 5000 by default; Android emulator uses `10.0.2.2`.
- `lib/services/auth_service.dart` calls the documented ABP registration endpoint, posts form-urlencoded credentials to `/connect/token`, stores access/refresh tokens in `flutter_secure_storage`, refreshes on 401, and calls `/api/mobile/v1/profile/me`.
- The mobile API guide documents the same endpoints and request/response shapes.
- This is a coherent starter authentication integration, but it does not yet provide the full trip/booking domain API.

### Backend (ASP.NET Core / ABP)

- The repository is an ABP / OpenIddict solution with an EF Core SQL Server DbContext.
- `FeSektyDbContext` configures ABP Identity, OpenIddict, and standard ABP modules, but currently declares no custom Fe Sekty domain DbSets/entities.
- The visible custom mobile application services cover ping, registration, and current-user profile only.
- The documented mobile registration creates the `AppUser` role and returns a user DTO; registration does not return tokens. Login is a separate OpenIddict token request.
- The backend repo is readable through the current GitHub connection, but this connection does not have write permission to `ahmedshaddad00/FeSekty`. Backend implementation and migrations cannot be committed there until write access is granted by that repository owner.

### Dashboard

- `src/dashboard/api/client.js` defaults to `http://localhost:3000/api/v1`.
- Dashboard login sends JSON to `POST /auth/login`, whereas the backend mobile token endpoint requires form-urlencoded `POST /connect/token`. The backend does not currently document a separate Dashboard admin-login endpoint/client.
- The Dashboard client declares many resource endpoints, but they do not match the currently implemented backend API.
- `src/dashboard/pages/Dashboard.jsx` contains hard-coded KPI/chart/activity examples.
- `src/dashboard/data/sampleData.js` explicitly identifies itself as sample data; `DataPage.jsx` mutates local component state for actions rather than calling the server.
- The Dashboard repository is writable through the current GitHub connection.

## SQL Server export findings

Two different schema exports were supplied. Neither export contains Fe Sekty business-domain tables for universities, student profiles/verification, vehicles, trips, trip requests/bookings, notifications, complaints, reviews, emergency assistance, or audit/reporting specific to the product.

- `FeSekty User-Roles DB(1).sql`: 9 tables, including ABP Identity user/role tables and the extra `AbpUserPasskeys` and `AbpUserPasswordHistories` tables.
- `FeSekty User-Roles-auth DB(2).sql`: 11 tables, including ABP Identity tables and OpenIddict Applications, Authorizations, Scopes, and Tokens; it does not include the two extra tables above.
- These appear to be different/incomplete schema snapshots, not additive scripts that should both be run blindly. The correct schema must be reconciled against the backend EF Core migration and the actual development database before applying any changes.
- No product-specific tables should be invented or deployed until the team confirms the agreed MVP workflows and domain model.

## Critical security finding

The backend repository's checked-in `src/FeSekty.Web/appsettings.json` contains values that appear to be authentication/encryption passphrases. Treat them as exposed because the repository is public: rotate the affected secrets/certificates, move secrets to user-secrets or environment/secret-manager configuration, and ensure no production credentials remain in Git history. Do not copy these values into frontend configuration.

## Required implementation sequence

1. Obtain write access to the backend repository from its owner.
2. Confirm the authoritative SQL Server database/schema and the EF Core migration baseline; take a verified backup before any migration.
3. Agree on the MVP domain model (student profile/university verification, vehicle/driver verification, trip, booking/seat inventory, pickup/drop-off, cost share, complaint/emergency only if in MVP).
4. Implement backend domain entities, EF Core configurations/migrations, application services, DTOs, authorization policies, and API endpoints.
5. Add a dedicated, least-privilege Dashboard authentication client/flow. Do not reuse the public mobile client as an admin client without an explicit security design.
6. Align the Dashboard API client and all pages with the real ABP endpoints and DTOs; remove mock data from production paths and wire mutations to server operations.
7. Keep Flutter using the same backend and shared domain contracts; add trip/booking API calls as those backend services become available.
8. Run backend build/tests, Dashboard build/tests, Flutter analyze/tests, then live integration tests against a configured development SQL Server and emulator/browser.

## Do not mark complete yet

The system is not ready to be called integrated until the backend domain APIs exist, the Dashboard uses them, database migrations are applied and verified against the real DB, and cross-client integration tests pass. No migration was applied and no production data was modified during this audit.
