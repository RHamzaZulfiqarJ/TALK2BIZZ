# Module plan (v1: structure and flow)

How TALK2BIZZ is divided into modules and the order they are built in. Each
module is built **server first, then frontend**, and is finished only when its
page uses real API data.

## v1 scope

Version 1 builds the structure of the whole application and makes the complete
flow work end to end. **No trained model is integrated yet** (decision D-015).
Every AI step sits behind a small interface with a simple stand-in ("stub")
implementation, so the flow can be demonstrated now and the real models dropped
in later without changing the modules around them (NFR-10).

The flow v1 must demonstrate, using only the browser:

1. An admin sets up an **agent config** (persona, offer, price range, discount limit, AI notice).
2. An operator runs a **search** over the sample data (D-016) and the results become **leads**.
3. Each lead is **analysed** (stub analyser) and the operator **shortlists** or rejects it.
4. The operator adds a **contact**, records their **consent**, and **requests approval** to call.
5. An admin **approves** the call.
6. The operator runs the call in a **call console**: the tester types the caller's words, the
   stub agent replies by call state, and every turn and timing event is logged.
   Do-not-contact ends the call; the operator can **take over**.
7. The call ends with an **outcome**; a stub **extractor** fills the requirements form and a human
   **confirms** it.
8. A **callback** or **meeting** is scheduled; **notifications** tell the right people.
9. The **overview** shows the funnel and counts from real data.

## Modules

| # | Module | Tables | Frontend | Depends on | Status |
|---|---|---|---|---|---|
| M1 | Foundation | none | API client, shared UI pieces | none | **Done** 2026-12-16 |
| M2 | Auth & users | `users`, `user_sessions` | Login, Register, Settings → Users | M1 | Auth done; user management not started |
| M3 | Agent configs | `agent_configs` | Settings → Agent configs | M1, M2 | Not started |
| M4 | Leads & contacts | `businesses`, `contacts`, `lead_status_history` | Leads list, Lead detail | M1, M2 | Not started |
| M5 | Lead discovery | `business_searches`, `search_results` | Discover | M4 | Not started |
| M6 | Business analysis | `business_analyses` | Analysis panel on Lead detail | M4 | Not started |
| M7 | Call approvals | `call_approvals` | Approvals | M3, M4 | Not started |
| M8 | Calling | `calls`, `call_turns`, `call_events` | Calling (call console) | M7 | Not started |
| M9 | Call records & extraction | `call_extractions` (+ reads M8 tables) | Calls list, Call detail | M8 | Not started |
| M10 | Follow-ups & meetings | `follow_ups`, `meetings` | Schedule (new page), panels on Lead detail | M4, M8 | Not started |
| M11 | Notifications | `notifications` | Header bell | M7-M10 | Not started |
| M12 | Overview dashboard | reads all | Overview | M4-M10 | Not started |
| M13 | Compliance & retention | reads `contacts`, `calls` | Settings → Compliance | M4, M8 | Not started |

Update the **Status** column when a module is finished.

### Milestones

Each milestone ends with a demo of the flow so far. Modules inside one milestone
can be built in parallel once their dependencies are done.

| Milestone | Modules | Demo at the end |
|---|---|---|
| A. CRM core | M1, M2, M3, M4 | Sign in, create an agent config, add a lead with contacts, move it through statuses with history |
| B. Lead pipeline | M5, M6, M7 | Search → leads → analyse → shortlist → request and approve a call |
| C. Calls | M8, M9 | Run a typed test call to its outcome, then review the transcript, timings and confirmed requirements |
| D. After the call | M10, M11, M12, M13 | Book a callback or meeting, see notifications and the live overview, show do-not-contact handling |

## How every module is built

1. **Server**
   - `app/schemas/<module>.py`: request and response models (field names equal column names).
   - `app/controllers/<module>.py`: the business rules from the [data dictionary](database/data-dictionary.md).
     All status changes and checks live here, never in routes.
   - `app/routes/<module>.py`: endpoints under `/api/<area>`, each with a `response_model`
     and the right role check.
   - `tests/test_<module>.py`: tests for each endpoint and rule, named after rule or SRS IDs.
2. **Frontend**
   - `client/lib/api/<module>.ts`: typed functions for that module's endpoints.
   - The page under `client/app/(dashboard)/dashboard/<page>/`, with module components in
     `client/components/<module>/`.
   - Remove the page's sample data. Every list shows loading, empty and error states.
3. **Done when** all of these hold:
   - endpoints and rules are tested and the full test suite passes;
   - the page works on real data with no sample data left;
   - `npm run build` and `npm run lint` pass;
   - this file's Status column and any changed docs (ERD, data dictionary) are updated in the same commit.

## AI integration points (stubs in v1)

All live in `server/app/integrations/`. Each has an interface plus a stub, and a
setting chooses the implementation, so a stub can be swapped for the real model
without touching controllers or the frontend.

| Interface | Used by | v1 stub | Later |
|---|---|---|---|
| `DiscoverySource` | M5 | Returns matching businesses from the bundled sample file (D-016) | A real business-data source in a later version (decision D-016) |
| `BusinessAnalyzer` | M6 | Rules: no website → high score, social media only → medium, etc. Fills the analysis fields with fixed text | LLM-based analysis |
| `ConversationEngine` | M8 | Scripted replies per call state; keyword intent detection (`mehnga` → price objection, `dobara call na` → do-not-contact) | LoRA reply model + turn-end detector |
| `RequirementExtractor` | M9 | The SRS keyword baseline: fills schema v1 fields it can match and leaves the rest `"unknown"` | Fine-tuned extractor (kept as the baseline in the evaluation) |
| Speech (ASR/TTS) | M8 | None: the tester types the caller's words and reads the agent's replies | Separate voice service streaming audio (proposal P-2), using the same call endpoints and events |

The stubs for `ConversationEngine` and `RequirementExtractor` are the SRS
"prompted/keyword baselines" in spirit, so they remain useful as comparison
points after the real models arrive.

## Module details

### M1 Foundation (done)
**Server**
| Piece | Where | Use |
|---|---|---|
| Error format | `app/core/errors.py` | Every error is `{"detail": ...}`. A broken database rule returns 409 naming the constraint; unexpected errors return a generic 500 and are logged server-side. SQL parameter values are kept out of errors and logs (`hide_parameters`) |
| List format | `app/core/pagination.py` | `Page[T]`, `PageParams` (`?page=&page_size=`, max 100) and `paginate(query, params)` |
| Roles | `app/core/dependencies.py` | `require_role(...)` and `require_admin`; 403 for the wrong role, 401 when not signed in |
| Health | `GET /api/health` | `{"status", "database", "environment"}`; 503 when the database is unreachable |
| Integrations | `app/integrations/` | `Registry` of named implementations; how to add an interface and its stub is in the package docstring |
| Demo data | `python -m app.seed --admin-email ...` | Admin, agent config "default" v1 and 12 fictional businesses (`app/data/sample_businesses.json`). Safe to repeat; refused when `APP_ENV=production` |

**Frontend**
| Piece | Where | Use |
|---|---|---|
| API client | `lib/api/` | `api<T>()` with `ApiError` (`status`, `message`, `fieldErrors`); one file per module (`auth.ts`, `health.ts`, ...) |
| Data loading | `lib/hooks/use-api.ts` | `useApi(load, deps)` returns `{data, error, loading, reload}` and cancels stale requests |
| Status colours | `lib/status.ts` | Tone and label for every data-dictionary status value |
| Shared UI | `components/ui/` | `DataTable` (pagination and states), `StatusBadge`, `LoadingState`/`EmptyState`/`ErrorState`, `ConfirmDialog`, `useToast`, `FormField`/`Input`/`Textarea`/`Select` |
| Pages | `/dashboard/schedule`, `/dashboard/settings` | Sidebar entries. Schedule is a placeholder until M10; Settings shows system status and placeholders for M2, M3, M13 |

Tests: `server/tests/test_foundation.py`.

### M2 Auth & users
- **Done:** register, login, me, logout.
- **Server, to add:**
  - `GET /api/users` (admin);
  - `PATCH /api/users/{id}` (role, `is_active`) (admin);
  - `DELETE /api/users/{id}`: soft delete via `deleted_at` (admin).
- **Open:** who may register (O-7). Until then, registration stays open and new accounts are admins (D-005).
- **Frontend:** Settings → Users tab.

### M3 Agent configs
**Server**
- `GET /api/agent-configs` and `GET /api/agent-configs/{id}`.
- `POST /api/agent-configs` creates version 1.
- `POST /api/agent-configs/{id}/versions` saves edits as a new version. Configs are never edited in place (R5).
- `PATCH /api/agent-configs/{id}` may change only `is_active`.
- All writes are admin only.

**Frontend:** Settings → Agent configs, with a version list and a "new version" form showing the current values.

### M4 Leads & contacts
**Server**
- Businesses:
  - `GET /api/businesses` (filter by `lead_status`, city, text search);
  - `POST /api/businesses` (manual entry);
  - `GET /api/businesses/{id}` (with contacts, latest analysis, history);
  - `PATCH /api/businesses/{id}`.
- `POST /api/businesses/{id}/status` `{new_status, reason}`: the **only** way to change
  `lead_status`. Checks the transition table and writes `lead_status_history` (R6).
  Other modules call the same controller function.
- Contacts:
  - `POST /api/businesses/{id}/contacts`, `PATCH /api/contacts/{id}`;
  - `POST /api/contacts/{id}/consent` (records `consent_status`, `consent_recorded_at`, `consent_note`);
  - `POST /api/contacts/{id}/do-not-contact` (R2 for requests made outside a call).

**Frontend**
- Leads list: filters, status badges, bulk shortlist/reject.
- New Lead detail page `/dashboard/leads/[id]`: business info, contacts with consent/DNC, status history, actions for allowed transitions.

### M5 Lead discovery
**Server**
- `POST /api/searches` `{keyword, location, source_scope}` runs the `DiscoverySource`.
  It creates or reuses businesses (unique on `source` + `external_id`) and a search
  result per business. Status goes `pending → running → completed | failed`.
- Importing real business lists (CSV or an external source) is left for a later version (D-016).
- `GET /api/searches` and `GET /api/searches/{id}` (with results).

**Frontend:** Discover page with a search form, search history and a result list linking to leads.

### M6 Business analysis
**Server**
- `POST /api/businesses/{id}/analyses` runs the `BusinessAnalyzer`. On completion the
  lead moves `discovered → analysed`.
- `POST /api/searches/{id}/analyse-all` analyses every lead from a search.
- `GET /api/businesses/{id}/analyses`.

**Frontend:** an analysis panel on Lead detail (score, opportunities, evidence, limitations), an "Analyse" button, and a score column on the Leads list.

### M7 Call approvals
**Server**
- `POST /api/approvals` `{contact_id, agent_config_id, max_attempts, notes}` creates a `pending` approval.
  Requirements: the lead is `shortlisted`, the contact is `consented` and not DNC.
  Sends an `approval_needed` notification.
- `POST /api/approvals/{id}/approve` `{valid_until, max_attempts}` (admin): lead → `approved_for_calling`.
- `POST /api/approvals/{id}/reject` `{reason}` and `POST /api/approvals/{id}/revoke` (admin).
- `GET /api/approvals?status=`. An approval past `valid_until` is shown and saved as `expired`.

**Frontend:** Approvals page with pending, approved and closed tabs, and approve/reject dialogs.

### M8 Calling
**Server**
- `POST /api/calls` `{approval_id, system_variant}` checks rule R1, sets `attempt_number`
  and creates a `queued` call. When the last attempt is used, the approval becomes `used`.
- `POST /api/calls/{id}/start`: `in_progress` and a `call_started` event. The first agent
  turn, in state `disclosure`, is the config's `disclosure_text` (R3). The lead moves to `contacted`.
- `POST /api/calls/{id}/turns` `{text}`: one caller turn, typed by the tester. The
  `ConversationEngine` returns the next state and the agent's reply. Before saving:
  - price and discount are checked against the config (R4; a violation logs `rule_blocked`
    and offers takeover);
  - do-not-contact ends the call and applies R2.

  Each step logs `call_events` with `offset_ms`.
- `POST /api/calls/{id}/takeover`: `agent_mode = human`. Afterwards the operator types the agent's turns.
- `POST /api/calls/{id}/end` `{outcome, summary}`.

**Frontend:** Calling page with a queue of approved contacts and a call console: transcript, current state, typing box, takeover and end buttons, and an outcome form.

### M9 Call records & extraction
**Server**
- `GET /api/calls` (filter by status, outcome, variant, date).
- `GET /api/calls/{id}`: turns, events, and latency computed from events
  (TTFA, barge-in stop time; empty until audio exists).
- `POST /api/calls/{id}/extractions` runs the `RequirementExtractor` (schema v1).
- `POST /api/extractions/{id}/confirm` `{confirmed_fields}`: human confirmation (R9).
  An interested outcome moves the lead to `qualified` and sends `lead_qualified`.

**Frontend**
- Calls list.
- New Call detail page `/dashboard/calls/[id]`: transcript, event timeline, the extraction next to an editable confirmation form, and links to the lead and to follow-ups.

### M10 Follow-ups & meetings
**Server**
- Follow-ups: `GET/POST /api/follow-ups`, `PATCH /api/follow-ups/{id}`,
  `POST /api/follow-ups/{id}/complete`. A callback moves the lead to `callback_scheduled` (R10).
- Meetings:
  - `GET/POST /api/meetings`, `PATCH /api/meetings/{id}`;
  - `POST /api/meetings/{id}/confirm` checks the organiser's confirmed meetings for overlap and returns
    409 on conflict (the database also refuses it on PostgreSQL, R7). The lead moves to `meeting_booked`;
  - `POST /api/meetings/{id}/cancel`.

**Frontend**
- New Schedule page `/dashboard/schedule`: due and overdue callbacks, tasks, and an upcoming meetings list.
- Lead detail and Call detail get "schedule callback" and "book meeting" actions.

### M11 Notifications
**Server**
- `GET /api/notifications?unread=true`, `POST /api/notifications/{id}/read`, `POST /api/notifications/read-all`.
- Notifications are created only through one controller function, which other modules call
  (types are in the data dictionary).

**Frontend:** the header bell with an unread count and a dropdown list linking to the related lead or call.

### M12 Overview dashboard
**Server:** `GET /api/overview` returns:
- leads by status (the funnel);
- pending approvals;
- calls by outcome and variant;
- callbacks due today;
- the next meetings.

**Frontend:** the Overview page fed by that endpoint; its sample numbers are removed.

### M13 Compliance & retention
**Server**
- `GET /api/contacts?do_not_contact=true`.
- Commands in `app/jobs/` (run by hand or on a schedule):
  - `expire_approvals`;
  - `callback_due_notifications`;
  - `retention_cleanup`: deletes calls past `retention_until` with their turns, events,
    extractions and recordings (default period: open decision O-5).

**Frontend:** Settings → Compliance, with the do-not-contact list, retention settings and the date each job last ran.

## Frontend pages after v1

| Route | Module |
|---|---|
| `/dashboard` | M12 |
| `/dashboard/discover` | M5 |
| `/dashboard/leads`, `/dashboard/leads/[id]` | M4, M6 |
| `/dashboard/approvals` | M7 |
| `/dashboard/calling` | M8 |
| `/dashboard/calls`, `/dashboard/calls/[id]` | M9 |
| `/dashboard/schedule` | M10 |
| `/dashboard/settings` (Users, Agent configs, Compliance) | M2, M3, M13 |
