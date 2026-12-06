// Shared auth API for Sign In, Sign Up and password recovery.
// The dashboard reads the same "fs-token" session key after successful sign in.
import { post } from "./httpClient";
import { mockAuth } from "./mockAuth";
import { mockApi as mockPassword } from "./mockPassword";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const saveSession = (result) => {
  const token = result?.token || result?.accessToken || result?.data?.token || result?.data?.accessToken;
  if (token) {
    try {
      localStorage.setItem("fs-token", token);
      const refreshToken = result?.refreshToken || result?.data?.refreshToken;
      if (refreshToken) localStorage.setItem("fs-refresh-token", refreshToken);
    } catch {}
  }
  return result;
};

export const login = async (payload) => {
  const result = USE_MOCK ? await mockAuth.login(payload) : await post("/auth/login", payload);
  return saveSession(result);
};

export const register = (payload) =>
  USE_MOCK ? mockAuth.register(payload) : post("/auth/register", payload);

export const checkEmail = (payload) =>
  USE_MOCK ? mockPassword.checkEmail(payload) : post("/auth/password/check-email", payload);

export const sendCode = (payload) =>
  USE_MOCK ? mockPassword.sendCode(payload) : post("/auth/password/send-code", payload);

export const verifyCode = (payload) =>
  USE_MOCK ? mockPassword.verifyCode(payload) : post("/auth/password/verify-code", payload);

export const resetPassword = (payload) =>
  USE_MOCK ? mockPassword.resetPassword(payload) : post("/auth/password/reset", payload);

export const isMockMode = USE_MOCK;
