import { api } from "./client";
import type { Page, PageQuery, User, UserRole } from "./types";

/** Filters for GET /api/users. Leave a filter out to include everyone. */
export interface UserListQuery extends PageQuery {
  role?: UserRole;
  is_active?: boolean;
}

/** Body for PATCH /api/users/{id}. Send at least one field. */
export interface UserChanges {
  role?: UserRole;
  is_active?: boolean;
}

/** Body for POST /api/users. */
export interface NewUser {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

/** POST /api/users (admin only): adds an operator. 409 when the email has an account. */
export function create(input: NewUser) {
  return api<User>("/api/users", { method: "POST", body: input });
}

/** GET /api/users (admin only). Removed users are never listed. */
export function list(query: UserListQuery = {}, signal?: AbortSignal) {
  return api<Page<User>>("/api/users", { query: { ...query }, signal });
}

/**
 * PATCH /api/users/{id} (admin only). Refused for your own account (403)
 * and when it would leave no active admin (409). Deactivating signs the user out.
 */
export function update(id: string, changes: UserChanges) {
  return api<User>(`/api/users/${encodeURIComponent(id)}`, { method: "PATCH", body: changes });
}

/** DELETE /api/users/{id} (admin only). Soft delete: the user is hidden and signed out. */
export function remove(id: string) {
  return api<void>(`/api/users/${encodeURIComponent(id)}`, { method: "DELETE" });
}
