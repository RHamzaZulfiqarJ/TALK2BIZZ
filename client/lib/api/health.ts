import { api } from "./client";
import type { Health } from "./types";

/** GET /api/health. Returns 503 (thrown as ApiError) when the database is unreachable. */
export function getHealth(signal?: AbortSignal) {
  return api<Health>("/api/health", { signal });
}
