/**
 * Backend API. One file per module (docs/modules.md):
 *   client.ts  - api() wrapper and ApiError
 *   types.ts   - shared types (Page, User, ...)
 *   health.ts  - GET /api/health
 *   auth.ts    - M2 Auth
 * Add `<module>.ts` for each new module and re-export it here.
 */

export * from "./client";
export * from "./types";
export * as authApi from "./auth";
export * from "./health";
