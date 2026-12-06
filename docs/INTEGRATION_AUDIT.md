# Fe Sekty Integration Audit

Date: 2026-12-06  
Branch: `integration/backend-audit`

## Scope inspected

Repositories inspected:
- Flutter: `potatoleague666-dotcom/Fe-Sekty`
- Dashboard: `potatoleague666-dotcom/Fe-Sekty-Dashboard-`
- Backend: `ahmedshaddad00/FeSekty`

The first two repositories are writable by the connected GitHub account. The backend repository is currently readable but not writable.

## Verified architecture

### Backend

The backend repository is an ASP.NET Core .NET 10 layered ABP solution using ABP 10.7.0, EF Core, SQL Server, and OpenIddict.

The currently implemented custom mobile application services are:
- `GET /api/mobile/v1/system/ping`
- `POST /api/mobile/v1/auth/register`
- `GET /api/mobile/v1/profile/me`

Login and refresh use the OpenIddict token endpoint:
- `POST /connect/token` with `grant_type=password`
- `POST /connect/token` with `grant_type=refresh_token`

The mobile registration service creates an ABP identity user and assigns the `AppUser` role. The profile service returns the authenticated user's identity information and roles.

The current `FeSektyDbContext` has ABP Identity module DbSets and no custom Fe Sekty business entities/DbSets. The inspected source tree contains no custom Dashboard, Driver, Ride/Trip, Complaint, or RoleApplication application services.

### Flutter

The Flutter repository already contains:
- A Dio-based `AuthService`
- Secure token storage
- Register request matching `MobileRegisterInput`
- OpenIddict password-grant login and refresh
- Current-user retrieval
- Android emulator base URL `http://10.0.2.2:5000`

The Flutter client paths and request shapes match the backend mobile API guide. This is source-level verification only; no emulator or live backend test was run.

### Dashboard

The Dashboard is a React 19 + Vite 7 application.

Its current API client defaults to:
- `http://localhost:3000/api/v1`

It calls custom paths such as:
- `/auth/login`
- `/dashboard/summary`
- `/riders`
- `/drivers`
- `/role-applications`
- `/rides`
- `/routes`
- `/complaints`
- `/admins`
- `/audit-log`

Those custom Dashboard endpoints are not implemented in the inspected backend source. The backend's currently documented custom API surface is the mobile API above plus ABP module APIs.

The Dashboard also imports `src/dashboard/data/sampleData.js`. Its page actions currently update React component state; they do not persist changes to the backend/database. Dashboard KPI values and chart series are also hardcoded in the current page source.

The Dashboard's separate auth pages additionally use mock authentication by default in development unless `VITE_USE_MOCK=false`.

## SQL export review

The two supplied SQL files are partial schema exports, not a complete application schema.

### `FeSekty User-Roles DB(1).sql`

Contains 9 tables:
- `AbpRoleClaims`
- `AbpRoles`
- `AbpUserClaims`
- `AbpUserLogins`
- `AbpUserPasskeys`
- `AbpUserPasswordHistories`
- `AbpUserRoles`
- `AbpUsers`
- `AbpUserTokens`

### `FeSekty User-Roles-auth DB(2).sql`

Contains 11 tables:
- `AbpRoleClaims`
- `AbpRoles`
- `AbpUserClaims`
- `AbpUserLogins`
- `AbpUserRoles`
- `AbpUsers`
- `AbpUserTokens`
- `OpenIddictApplications`
- `OpenIddictAuthorizations`
- `OpenIddictScopes`
- `OpenIddictTokens`

Neither supplied export contains custom Fe Sekty business tables for students/profiles, vehicles, trips/rides, reservations, routes, complaints, notifications, reviews, emergency requests, or dashboard audit data.

The two exports differ. They must not be blindly merged or used to drop/replace live tables. The actual database and EF Core migration history must be inspected before generating or applying migrations.

## Blocking integration gaps

1. The Dashboard expects a separate API contract under `/api/v1` on port 3000, but the inspected backend is an ABP application currently documented on port 5000 with `/api/mobile/v1` and `/connect/token`.
2. The backend does not currently expose the Dashboard's domain endpoints.
3. The backend DbContext currently has no custom Fe Sekty business entities.
4. The provided SQL exports do not show the required business tables.
5. The Dashboard still uses local sample data and in-memory-only mutations.
6. The Dashboard login flow is not aligned with the backend's current OpenIddict mobile token flow. A proper admin client/authentication flow and server-side role/permission enforcement must be agreed and implemented in the backend.
7. The backend repository is read-only for the connected GitHub account, so backend implementation and migrations cannot safely be committed there yet.

## Required implementation order

1. Obtain write access to `ahmedshaddad00/FeSekty` for the connected GitHub account, or have the backend owner create a working branch and grant write access.
2. Inspect the live database and applied EF Core migrations; confirm which SQL export represents the current database state.
3. Agree on the domain model and create only the missing business entities/migrations (preserving all existing data).
4. Implement protected ABP application services and DTOs for the Dashboard's actual required features.
5. Define the Dashboard authentication flow using OpenIddict/ABP and enforce admin permissions on the server.
6. Replace Dashboard sample data and local-only mutations with calls to the real backend APIs.
7. Keep Flutter's existing mobile authentication contract compatible; add mobile business endpoints only when required by implemented features.
8. Run backend build/tests, Dashboard build/tests, and Flutter analyze/tests; then run live integration tests against a configured development database and Android emulator.

## Safety and verification notes

- No database migration was applied.
- No production data was changed.
- No credentials were added to source control.
- No live backend/emulator integration test was run from this audit.
- Do not mark any feature complete until the corresponding API, persistence operation, authorization rule, and test have been verified.
