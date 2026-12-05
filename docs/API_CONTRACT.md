# Fe Sekty — Forgot Password API Contract

This document explains how the Frontend and Backend work together in the Forgot Password feature.

Both developers must follow the same rules to make sure everything works correctly.

If anything needs to change, update this file first, then update the code.

---

## Setup

- **Base URL:** `http://localhost:3000/api` (Backend team will confirm the final URL).
- **Format:** JSON.
- **Method:** All endpoints use `POST`.
- **Authentication:** Not required because the user is logged out.
- **CORS:** The Backend must allow requests from `http://localhost:5173` (Frontend development URL).

## Response Format

All APIs must return one of these two formats.

**Success Response:**

```json
{
  "success": true,
  "data": {}
}
```

**Error Response:**

```json
{
  "success": false,
  "error": {
    "code": "EMAIL_NOT_FOUND",
    "message": "No account found with this email."
  }
}
```

The Frontend will display `error.message` to the user.

The Backend must send short and clear English messages.

## Forgot Password Flow

The user follows these steps:

```text
Forgot Password
       |
       v
   Check Email
       |
       v
 Password Recovery
       |
       v
    Send Code
       |
       v
    Enter Code
       |
       v
   Verify Code
       |
       v
 Change Password
       |
       v
    Reset Password
       |
       v
  Password Changed
```

The user can also request a new code using the Resend button.

---

## 1. Check Email

`POST /auth/password/check-email`

**Page:** Forgot Password

**Action:** Continue

**Purpose:** Check if the entered email belongs to an existing account.

**Request:**

```json
{
  "email": "ahmed@mail.com"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "maskedEmail": "a***@mail.com"
  }
}
```

**Possible Errors:**

| HTTP Status | Error Code | Meaning |
|---|---|---|
| 404 | `EMAIL_NOT_FOUND` | No account found with this email. |
| 422 | `INVALID_EMAIL` | The email format is invalid. |

---

## 2. Send Verification Code

`POST /auth/password/send-code`

**Pages:** Password Recovery and Enter Code

**Actions:** Send Code / Resend

**Purpose:** Send a 4-digit verification code to the user's email.

Both buttons use the same endpoint.

**Request:**

```json
{
  "email": "ahmed@mail.com"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "expiresInSeconds": 300,
    "resendAfterSeconds": 45
  }
}
```

**Backend Requirements:**

- Send a 4-digit numeric code to the user's email.
- The code expires after 5 minutes (300 seconds).
- The user must wait 45 seconds before requesting another code.
- Sending a new code must invalidate the previous code.

**Possible Errors:**

| HTTP Status | Error Code | Meaning |
|---|---|---|
| 404 | `EMAIL_NOT_FOUND` | No account found with this email. |
| 429 | `TOO_MANY_REQUESTS` | Too many requests. Please try again later. |

---

## 3. Verify Code

`POST /auth/password/verify-code`

**Page:** Enter Code

**Action:** Verify

**Purpose:** Check if the code entered by the user is correct and create a reset token.

**Request:**

```json
{
  "email": "ahmed@mail.com",
  "code": "1234"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "resetToken": "eyJhbGciOi..."
  }
}
```

**Backend Requirements:**

- Check if the code is correct.
- Check if the code has expired.
- If the code is correct, create a `resetToken`.
- The `resetToken` expires after 10 minutes.
- The `resetToken` can only be used once.

**Possible Errors:**

| HTTP Status | Error Code | Meaning |
|---|---|---|
| 400 | `INVALID_CODE` | The verification code is incorrect. |
| 410 | `CODE_EXPIRED` | The verification code has expired. |
| 429 | `TOO_MANY_ATTEMPTS` | Too many incorrect attempts. |

---

## 4. Reset Password

`POST /auth/password/reset`

**Page:** Change Password

**Action:** Change Password

**Purpose:** Save the user's new password.

**Request:**

```json
{
  "resetToken": "eyJhbGciOi...",
  "newPassword": "Abcdefg1"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": null
}
```

**Password Requirements:**

The new password must:

- Contain at least 8 characters.
- Include at least one uppercase letter (A-Z).
- Include at least one number (0-9).

The Backend must check these rules again, even if the Frontend already checks them.

The Frontend is responsible for checking if the new password and confirm password match.

**Possible Errors:**

| HTTP Status | Error Code | Meaning |
|---|---|---|
| 401 | `INVALID_TOKEN` | The token is invalid, expired, or already used. |
| 422 | `WEAK_PASSWORD` | The password does not meet the requirements. |

---

## 5. Security Requirements

The Backend must follow these security rules:

- The verification code must contain exactly 4 numeric digits.
- The code expires after 5 minutes.
- Allow a maximum of 5 incorrect attempts for each code. After that, invalidate the code.
- The `resetToken` expires after 10 minutes.
- The `resetToken` must be used only once.
- Limit requests by email address and IP address.
- Never log verification codes or reset tokens.
- Always validate password requirements on the Backend.

## 6. Important Notes

**Email Privacy:**

The current design shows an error when an email does not exist.

This means users may discover which emails have registered accounts.

If the Backend team wants to protect email privacy, it can return a success response even when the email does not exist.

If this approach is used, the Frontend must remove the `EMAIL_NOT_FOUND` error message.

**Unexpected Errors:**

If the Backend returns an error without the required response format, the Frontend will display:

`Something went wrong. Please try again.`

**Network Errors:**

If the Frontend cannot connect to the Backend, it will handle the error using:

`NETWORK_ERROR`

**Not Included:**

The Sign In API is not included in this document. It will have a separate API Contract.

---

## 7. Final Agreement

Both Frontend and Backend developers must follow the same:

- API endpoints.
- Request data.
- Response format.
- HTTP status codes.
- Error codes.
- Security requirements.

If any changes are needed, both developers must agree and update this document before changing the code. 