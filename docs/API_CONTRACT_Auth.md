# Fe Sekty — API Contract

This file is the agreement between the frontend and the backend.
The frontend sends requests exactly as written here. The backend replies exactly as written here.
If anything needs to change, change this file first, then the code.

## Setup

- **Base URL (placeholder, backend team will confirm):** `http://localhost:3000/api`
  Full example: `POST http://localhost:3000/api/auth/login`
  The frontend reads it from `VITE_API_URL` in its `.env` file.
- **Format:** JSON. All endpoints are `POST`.
- **CORS:** in development the frontend runs on `http://localhost:5173`. The backend must allow this origin, or the browser blocks every request.

## Response envelope

Success:
```json
{ "success": true, "data": { } }
```
Error (HTTP status + body):
```json
{ "success": false, "error": { "code": "ERROR_CODE", "message": "Human-readable message" } }
```
The `message` should be short and user-friendly (English).
Any error response without this envelope is shown to the user as "Something went wrong. Please try again."
Every endpoint can also return `500 INTERNAL_SERVER_ERROR` for an unexpected server error.

## Endpoints overview

| # | Endpoint | Used by |
|---|---|---|
| 1 | `POST /auth/login` | Sign In page |
| 2 | `POST /auth/register` | Sign Up page |
| 3 | `POST /auth/password/check-email` | Forgot Password page, "Continue" |
| 4 | `POST /auth/password/send-code` | Password Recovery page "Send Code", Enter Code page "Resend" |
| 5 | `POST /auth/password/verify-code` | Enter Code page, "Verify" |
| 6 | `POST /auth/password/reset` | Change Password page |

Password recovery flow:
```
Forgot Password ──check-email──▶ Password Recovery ──send-code──▶ Enter Code ──verify-code──▶ Change Password ──reset──▶ Password Changed
                                                                      └─ Resend ─ send-code
```

---

## 1. Login
`POST /auth/login` — Sign In page.

Request
```json
{ "email": "user@example.com", "password": "Abcdefg1" }
```
200
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOi...",
    "user": { "id": "1", "fullName": "Yahya Ahmed", "email": "user@example.com" }
  }
}
```
| HTTP | code | When |
|---|---|---|
| 401 | `INVALID_CREDENTIALS` | wrong email or wrong password (use the same error for both, do not reveal which one) |
| 403 | `ACCOUNT_DISABLED` | account is disabled |
| 422 | `INVALID_INPUT` | missing or malformed field |
| 429 | `TOO_MANY_ATTEMPTS` | too many failed logins |

## 2. Register
`POST /auth/register` — Sign Up page.

Request
```json
{ "fullName": "Yahya Ahmed", "email": "user@example.com", "phone": "01012345678", "password": "Abcdefg1" }
```
The frontend sends the phone without spaces or dashes (8 to 15 digits, optional leading `+`). The backend decides the exact phone format.

201
```json
{
  "success": true,
  "data": {
    "user": { "id": "2", "fullName": "Yahya Ahmed", "email": "user@example.com", "phone": "01012345678" }
  }
}
```
| HTTP | code | When |
|---|---|---|
| 409 | `EMAIL_ALREADY_EXISTS` | email is already registered |
| 409 | `PHONE_ALREADY_EXISTS` | phone is already registered |
| 422 | `INVALID_INPUT` | missing or malformed field, or password does not meet the rules |
| 429 | `TOO_MANY_REQUESTS` | too many registration attempts |

Password rules (same as reset): min 8 characters, one uppercase letter, one digit. The backend must re-check them.

## 3. Check email
`POST /auth/password/check-email` — Forgot Password page, "Continue".

Request
```json
{ "email": "user@example.com" }
```
200
```json
{ "success": true, "data": { "maskedEmail": "u***@example.com" } }
```
| HTTP | code | When |
|---|---|---|
| 404 | `EMAIL_NOT_FOUND` | no account with this email |
| 422 | `INVALID_EMAIL` | malformed email |

## 4. Send code
`POST /auth/password/send-code` — Password Recovery page "Send Code", and Enter Code page "Resend" (same endpoint).

Request
```json
{ "email": "user@example.com" }
```
200
```json
{ "success": true, "data": { "expiresInSeconds": 300, "resendAfterSeconds": 45 } }
```
Sends a **4-digit numeric** code to the email. A new code invalidates the previous one.

| HTTP | code | When |
|---|---|---|
| 404 | `EMAIL_NOT_FOUND` | no account with this email |
| 429 | `TOO_MANY_REQUESTS` | resent before `resendAfterSeconds`, or hourly limit hit |

## 5. Verify code
`POST /auth/password/verify-code` — Enter Code page, "Verify".

Request
```json
{ "email": "user@example.com", "code": "1234" }
```
200
```json
{ "success": true, "data": { "resetToken": "eyJhbGciOi..." } }
```
`resetToken` is short-lived (suggest 10 min), single use, only valid for the reset step.

| HTTP | code | When |
|---|---|---|
| 400 | `INVALID_CODE` | wrong code |
| 410 | `CODE_EXPIRED` | code expired |
| 429 | `TOO_MANY_ATTEMPTS` | too many wrong attempts |

## 6. Reset password
`POST /auth/password/reset` — Change Password page.

Request
```json
{ "resetToken": "eyJhbGciOi...", "newPassword": "Abcdefg1" }
```
200
```json
{ "success": true, "data": null }
```
The confirm-password match is checked in the UI only.

| HTTP | code | When |
|---|---|---|
| 401 | `INVALID_TOKEN` | token missing, expired or already used |
| 422 | `WEAK_PASSWORD` | does not meet the password rules |

---

## Security requirements (backend side)

- The recovery code is only 4 digits (10,000 possibilities). Limit wrong attempts (suggest 5 per code, then invalidate it) and return `TOO_MANY_ATTEMPTS`.
- The code must expire (suggest 5 minutes) and return `CODE_EXPIRED`.
- `resetToken` must be single-use and short-lived (suggest 10 minutes).
- Rate-limit login, register, `check-email` and `send-code` per email and per IP.
- Re-check all input and the password rules on the server. The frontend checks can be bypassed.
- Never log passwords, codes or tokens.

## Frontend rules

1. Each endpoint has its own function in `src/api/authApi.js`.
2. All requests go through the shared `src/api/httpClient.js`. Pages never call `fetch` directly.
3. API functions return the `data` object of a successful response.
4. Errors are thrown as `ApiError`. The frontend uses `ApiError.code` to decide what to show.
5. While a request is loading, the submit button is disabled.
6. Passwords are never stored in local storage.

## Open questions (to agree on with the backend dev)

- **Session after login:** is it (a) `accessToken` in the response body, or (b) an httpOnly cookie? Option (b) needs `credentials: "include"` in the frontend and CORS with credentials on the server.
- **Phone format:** local (`01012345678`) or international (`+201012345678`)?
- **`user.id` type:** string or number? Frontend does not depend on it, but keep it consistent.
- `check-email` and `send-code` reveal whether an email exists (the current design shows an error for unknown emails). If the backend prefers not to reveal it, return 200 with a masked email for any input, and tell the frontend dev to remove the `EMAIL_NOT_FOUND` message.
- Not covered yet: post-login navigation and token storage.