import { api } from "./client";
import type { MessageResponse, User } from "./types";

export interface LoginResponse {
  message: string;
  user: User;
}

export function login(email: string, password: string) {
  return api<LoginResponse>("/api/auth/login", { method: "POST", body: { email, password } });
}

export function getMe(signal?: AbortSignal) {
  return api<User>("/api/auth/me", { signal });
}

export function logout() {
  return api<MessageResponse>("/api/auth/logout", { method: "POST" });
}
