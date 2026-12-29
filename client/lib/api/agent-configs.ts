import { api } from "./client";
import type { Page, PageQuery } from "./types";

/** One version of an agent config. Its content never changes; a change is a new version. */
export interface AgentConfig {
  id: string; // UUID
  name: string;
  version: number;
  persona_name: string;
  organisation_name: string;
  offering_summary: string;
  disclosure_text: string;
  min_price_pkr: number;
  max_price_pkr: number;
  max_discount_pct: number;
  script_goals: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

export interface AgentConfigListQuery extends PageQuery {
  /** Include older versions, newest first. Default: only the latest of each name. */
  all_versions?: boolean;
  name?: string;
}

/** Body for POST /api/agent-configs. The server sets the version, creator and date. */
export type AgentConfigInput = Omit<AgentConfig, "id" | "version" | "created_by" | "created_at">;

/** POST /api/agent-configs (admin only): version 1 of a new config. 409 when the name is taken. */
export function create(input: AgentConfigInput) {
  return api<AgentConfig>("/api/agent-configs", { method: "POST", body: input });
}

/** GET /api/agent-configs (any signed-in user), ordered by name. */
export function list(query: AgentConfigListQuery = {}, signal?: AbortSignal) {
  return api<Page<AgentConfig>>("/api/agent-configs", { query: { ...query }, signal });
}
