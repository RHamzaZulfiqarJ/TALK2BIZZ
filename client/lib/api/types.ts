/** Shared API types. Field names match the database columns (docs/conventions.md). */

/** Standard list response: GET /api/...?page=&page_size= */
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface PageQuery {
  page?: number;
  page_size?: number;
}

export type UserRole = "admin" | "operator";

export interface User {
  id: string; // UUID
  first_name: string;
  last_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MessageResponse {
  message: string;
}

export interface Health {
  status: "ok" | "degraded";
  database: "ok" | "unreachable";
  environment: string;
}
