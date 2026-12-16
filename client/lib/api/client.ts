/**
 * Typed fetch wrapper for the FastAPI backend (docs/conventions.md, "API").
 *
 * Every call sends the session cookie. Every failure becomes an ApiError:
 * network problems (status 0), {"detail": "..."} messages, and 422 validation
 * errors with per-field messages in `fieldErrors`.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  /** Sent as JSON. */
  body?: unknown;
  /** Added to the URL; null, undefined and "" are skipped. */
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

export class ApiError extends Error {
  /** HTTP status, or 0 when the server could not be reached. */
  readonly status: number;
  /** Validation messages keyed by field name (from FastAPI 422 responses). */
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }
}

/** Turn anything thrown during a request into an ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  return new ApiError(0, "Unable to connect to the server. Please try again.");
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const url = new URL(path, API_URL);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function errorFromResponse(response: Response): Promise<ApiError> {
  const data = await response.json().catch(() => null);
  const detail = data?.detail;

  if (Array.isArray(detail)) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of detail as { loc?: (string | number)[]; msg?: string }[]) {
      const field = issue.loc?.[issue.loc.length - 1];
      if (typeof field === "string" && !fieldErrors[field]) {
        fieldErrors[field] = issue.msg ?? "Invalid value.";
      }
    }
    return new ApiError(response.status, "Please check the highlighted fields.", fieldErrors);
  }

  if (typeof detail === "string") {
    return new ApiError(response.status, detail);
  }

  return new ApiError(response.status, `Request failed (${response.status}). Please try again.`);
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, signal } = options;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      credentials: "include",
      signal,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error; // let callers ignore cancelled requests
    throw toApiError(error);
  }

  if (!response.ok) {
    throw await errorFromResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}
