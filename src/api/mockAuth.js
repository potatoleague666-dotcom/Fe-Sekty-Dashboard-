// Fake backend for Sign In / Sign Up (development demo mode).
// Test values:
//   email containing "toomany"  -> TOO_MANY_ATTEMPTS
//   email containing "exists"   -> EMAIL_ALREADY_EXISTS (register)
//   anything else               -> success
import { ApiError } from "./httpClient";

const wait = (ms = 700) => new Promise((r) => setTimeout(r, ms));

export const mockAuth = {
  async login({ email, password }) {
    await wait();

    if (email.includes("toomany")) {
      throw new ApiError("TOO_MANY_ATTEMPTS", "Too many attempts. Try again later.", 429);
    }
    return {
      accessToken: "mock-access-token",
      user: { id: "1", fullName: "Mock User", email },
    };
  },

  async register({ fullName, email }) {
    await wait();

    if (email.includes("exists")) {
      throw new ApiError("EMAIL_ALREADY_EXISTS", "This email is already registered.", 409);
    }

    return { user: { id: "2", fullName, email } };
  },
};