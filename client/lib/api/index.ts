/**
 * Backend API. One file per module (docs/modules.md):
 *   client.ts  - api() wrapper and ApiError
 *   types.ts   - shared types (Page, User, ...)
 *   health.ts  - GET /api/health
 *   auth.ts    - M2 Auth
 *   users.ts   - M2 user management (admin only)
 *   agent-configs.ts - M3 Agent configs
 * Add `<module>.ts` for each new module and re-export it here.
 */

export * from "./client";
export * from "./types";
export * as authApi from "./auth";
export * as usersApi from "./users";
export type { NewUser, UserChanges, UserListQuery } from "./users";
export * as agentConfigsApi from "./agent-configs";
export type { AgentConfig, AgentConfigInput, AgentConfigListQuery } from "./agent-configs";
export * from "./health";
