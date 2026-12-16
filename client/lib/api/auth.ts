import { api } from "./client";
import type { MessageResponse, User } from "./types";

export interface RegisterInput {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: User;
}

export function register(input: RegisterInput) {
  return api<User>("/api/auth/register", { method: "POST", body: input });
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
