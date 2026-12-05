// Fake backend used while the real one is not ready (VITE_USE_MOCK=true).
// Handy test values:
//   email containing "notfound"  -> EMAIL_NOT_FOUND
//   code 0000                    -> INVALID_CODE
//   any other 4-digit code       -> success
import { ApiError } from "./httpClient";

const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const maskEmail = (email) => {
  const [name, domain] = email.split("@");
  return `${name[0]}***@${domain}`;
};

export const mockApi = {
  async checkEmail({ email }) {
    await wait();
    if (email.includes("notfound")) throw new ApiError("EMAIL_NOT_FOUND", "No account found with this email.", 404);
    return { maskedEmail: maskEmail(email) };
  },
  async sendCode() {
    await wait();
    return { expiresInSeconds: 300, resendAfterSeconds: 45 };
  },
  async verifyCode({ code }) {
    await wait();
    if (code === "0000") throw new ApiError("INVALID_CODE", "The code you entered is incorrect.", 400);
    return { resetToken: "mock-reset-token" };
  },
  async resetPassword() {
    await wait();
    return null;
  },
};