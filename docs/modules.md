# Module plan (v1: structure and flow)

How TALK2BIZZ is divided into **modules** and each module into small
**sub-modules**. A sub-module is the unit of work: one branch, one pull request,
usually a day or less of work. Each module is built **server first, then
frontend**, and is finished only when its page uses real API data.

## v1 scope

Version 1 builds the structure of the whole application and makes the complete
flow work end to end. **No trained model is integrated yet** (decision D-015).
Every AI step sits behind a small interface with a simple stand-in ("stub")
implementation, so the flow can be demonstrated now and the real models dropped
in later without changing the modules around them (NFR-10).

**The AI calling agent is reserved for GPT-Live** (decision D-019). It is not
built in v1, not even as a stub: calls in v1 are placed by a person and logged
in the call console, so everything around a call (approvals, call records,
outcomes, requirements, follow-ups) is built and works now. The agent itself is
module **M14**, kept as a reserved slot until its integration starts.

The flow v1 must demonstrate, using only the browser:

1. An admin sets up an **agent config** (persona, offer, price range, discount limit, AI notice).
2. An operator runs a **search** over the sample data (D-016) and the results become **leads**.
3. Each lead is **analysed** (stub analyser) and the operator **shortlists** or rejects it.
4. The operator adds a **contact**, records their **consent**, and **requests approval** to call.
5. An admin **approves** the call.
6. The operator places the call and logs it in the **call console**: the AI notice is read first,
   then each turn is typed in as it happens, with timing events. Do-not-contact ends the call.
   (In a later version the GPT-Live agent (M14) holds the conversation and fills the same records.)
7. The call ends with an **outcome**; a stub **extractor** fills the requirements form and a human
   **confirms** it.
8. A **callback** or **meeting** is scheduled; **notifications** tell the right people.
9. The **overview** shows the funnel and counts from real data.

## Modules

| # | Module | Tables | Frontend | Sub-modules | Status |
|---|---|---|---|---|---|
| M1 | Foundation | none | API client, shared UI pieces | 9 | **Done** 2026-12-16 |
| M2 | Auth & users | `users`, `user_sessions` | Login, Settings → Users | 7 | **Done** 2026-12-29 |
| M3 | Agent configs | `agent_configs` | Settings → Agent configs | 6 | **Done** 2026-12-29 |
| M4 | Leads & contacts | `businesses`, `contacts`, `lead_status_history` | Leads list, Lead detail | 10 | 2/10 |
| M5 | Lead discovery | `business_searches`, `search_results` | Discover | 5 | 0/5 |
| M6 | Business analysis | `business_analyses` | Analysis panel on Lead detail | 5 | 0/5 |
| M7 | Call approvals | `call_approvals` | Approvals | 6 | 0/6 |
| M8 | Calling | `calls`, `call_turns`, `call_events` | Calling (call console) | 8 | 0/8 |
| M9 | Call records & extraction | `call_extractions` (+ reads M8 tables) | Calls list, Call detail | 7 | 0/7 |
| M10 | Follow-ups & meetings | `follow_ups`, `meetings` | Schedule, panels on Lead detail | 6 | 0/6 |
| M11 | Notifications | `notifications` | Header bell | 4 | 0/4 |
| M12 | Overview dashboard | reads all | Overview | 3 | 0/3 |
| M13 | Compliance & retention | reads `contacts`, `call_approvals`, `calls` | Settings → Compliance | 4 | 0/4 |
| M14 | Calling agent (GPT-Live) | writes M8 tables through the M8 endpoints | Live agent panel in the call console | 5 | *Reserved* (after v1, D-019) |

### Milestones

Each milestone ends with a demo of the flow so far.

| Milestone | Sub-modules | Demo at the end |
|---|---|---|
| A. CRM core | M1 (done), M2.1-M2.7, M3.1-M3.6, M4.1-M4.10 | Sign in, manage users, create an agent config, add a lead with contacts, move it through statuses with history |
| B. Lead pipeline | M5.1-M5.5, M6.1-M6.5, M11.1, M7.1-M7.6 | Search → leads → analyse → shortlist → request and approve a call |
| C. Calls | M8.1-M8.8, M9.1-M9.7 | Log a test call from the AI notice to its outcome, then review the transcript, timings and confirmed requirements |
| D. After the call | M10.1-M10.6, M11.2-M11.4, M12.1-M12.3, M13.1-M13.4 | Book a callback or meeting, see notifications and the live overview, show do-not-contact handling |

M14 is not part of any v1 milestone; it starts once GPT-Live access and the
open questions O-9 and O-10 are settled.

**Suggested order:** the sub-module tables below, top to bottom, with one
exception: **M11.1** (the notification helper) comes before M7, because approvals
are the first feature that sends notifications. Sub-modules whose dependencies
are done can be built in parallel by different team members.

## How to build a sub-module

1. **Start:** pick the next sub-module whose dependencies are done, create a branch
   named after it, e.g. `feature/m2.1-list-users`, and mark it *In progress* below.
2. **Server sub-modules** (layer "Server"):
   - `app/schemas/<module>.py`: request and response models (field names equal column names).
   - `app/controllers/<module>.py`: the rules from the [data dictionary](database/data-dictionary.md).
     All status changes and checks live here, never in routes.
   - `app/routes/<module>.py`: endpoints under `/api/<area>`, each with a `response_model`
     and the right role check, mounted in `app/main.py`.
   - `tests/test_<module>.py`: tests for every endpoint and rule in the sub-module,
     named after rule or SRS IDs.
3. **Client sub-modules** (layer "Client"):
   - `client/lib/api/<module>.ts`: typed functions for the module's endpoints.
   - The page under `client/app/(dashboard)/dashboard/<page>/`; module components in
     `client/components/<module>/`.
   - Use the M1 pieces: `useApi`, `DataTable`, `StatusBadge`, the three states,
     `ConfirmDialog`, `useToast`, `FormField`. Remove any sample data the sub-module replaces.
4. **Done when:**
   - the sub-module's own work is finished;
   - `python -m pytest -q` (server) or `npm run build` and `npm run lint` (client) pass;
   - its row below is marked **Done**, and any changed docs (ERD, data dictionary,
     decisions) are updated, all in the same pull request.

## AI integration points (stubs in v1)

All live in `server/app/integrations/` (see the M1 registry). Each has an
interface plus a stub, and a setting chooses the implementation, so a stub can be
swapped for the real model without touching controllers or the frontend.

| Interface | Built in | v1 stub | Later |
|---|---|---|---|
| `DiscoverySource` | M5.1 | Returns matching businesses from the bundled sample file (D-016) | A real business-data source in a later version (D-016) |
| `BusinessAnalyzer` | M6.1 | Rules: no website → high score, social media only → medium, etc. Fills the analysis fields with fixed text | LLM-based analysis |
| `RequirementExtractor` | M9.3 | The SRS keyword baseline: fills schema v1 fields it can match and leaves the rest `"unknown"` | Fine-tuned extractor (kept as the baseline in the evaluation) |
| `CallingAgent` | M14 (reserved) | None: in v1 a person places the call and logs it in the console | GPT-Live (D-019): one live session listens, replies and speaks; its transcript and timing events go through the M8 call endpoints, and the operator can take over |

The `RequirementExtractor` stub is the SRS keyword baseline in spirit, so it
remains a useful comparison point after a real extractor arrives.

## Sub-modules

Status values: *Not started*, *In progress*, **Done** (with date), *Blocked* (with the reason).

### M1 Foundation (done)

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M1.1 | Error format | Server | `app/core/errors.py`: every error is `{"detail": ...}`; a broken database rule returns 409 naming the constraint; unexpected errors return a generic 500 and are logged server-side; SQL parameter values kept out of errors and logs | **Done** 2026-12-16 |
| M1.2 | List format | Server | `app/core/pagination.py`: `Page[T]`, `PageParams` (`?page=&page_size=`, max 100), `paginate(query, params)` | **Done** 2026-12-16 |
| M1.3 | Roles | Server | `require_role(...)` and `require_admin` in `app/core/dependencies.py`: 403 for the wrong role, 401 when not signed in | **Done** 2026-12-16 |
| M1.4 | Health check | Server | `GET /api/health` → `{"status", "database", "environment"}`; 503 when the database is unreachable | **Done** 2026-12-16 |
| M1.5 | Integrations registry | Server | `app/integrations/`: `Registry` of named implementations; how to add an interface and its stub is in the package docstring | **Done** 2026-12-16 |
| M1.6 | Demo data | Server | `python -m app.seed --admin-email ...`: admin, agent config "default" v1, 12 fictional businesses (`app/data/sample_businesses.json`); safe to repeat; refused when `APP_ENV=production` | **Done** 2026-12-16 |
| M1.7 | API client | Client | `lib/api/`: `api<T>()` with `ApiError` (`status`, `message`, `fieldErrors`), one file per module; `lib/hooks/use-api.ts`: `useApi(load, deps)` → `{data, error, loading, reload}` | **Done** 2026-12-16 |
| M1.8 | Shared UI | Client | `lib/status.ts` (tone and label for every status value); `components/ui/`: `DataTable`, `StatusBadge`, `LoadingState`/`EmptyState`/`ErrorState`, `ConfirmDialog`, `useToast`, `FormField`/`Input`/`Textarea`/`Select` | **Done** 2026-12-16 |
| M1.9 | Schedule and Settings shells | Client | Sidebar entries; Schedule placeholder (until M10); Settings with system status and placeholders for M2, M3, M13 | **Done** 2026-12-16 |

Tests: `server/tests/test_foundation.py`.

### M2 Auth & users

Already done before M1: register, login, me, logout.

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M2.1 | List users | Server | `GET /api/users` (admin): paginated, filter by `role` and `is_active`, excludes soft-deleted users | **Done** 2026-12-23 |
| M2.2 | Change role and active state | Server | `PATCH /api/users/{id}` (admin): `role`, `is_active`. Refuses to change your own role or active state, and refuses to leave no active admin. Deactivating revokes the user's session (rule R11) | **Done** 2026-12-23 |
| M2.3 | Remove a user | Server | `DELETE /api/users/{id}` (admin): soft delete (`deleted_at`), session revoked, same guards as M2.2; the email stays taken | **Done** 2026-12-23 |
| M2.4 | Settings tabs | Client | `lib/api/users.ts`; Settings page split into tabs: Users, Agent configs, Compliance (system status stays on top) | **Done** 2026-12-23 |
| M2.5 | Users table | Client | Users tab: `DataTable` with name, email, role and active badges, filters, pagination | **Done** 2026-12-24 |
| M2.6 | User actions | Client | Change role, deactivate/reactivate and remove, each through `ConfirmDialog` with toasts; actions hidden from operators and for your own row | **Done** 2026-12-25 |
| M2.7 | Registration policy | Both | Only admins create accounts, and new accounts are operators (D-020): public registration is closed, `POST /api/users` (admin) and an "Add user" form in Settings → Users replace it | **Done** 2026-12-29 |

### M3 Agent configs

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M3.1 | List and view configs | Server | `GET /api/agent-configs` (latest version of each name; `?all_versions=true` for history) and `GET /api/agent-configs/{id}`; readable by every signed-in user (operators choose a config in M7), optional `?name=` | **Done** 2026-12-25 |
| M3.2 | Create a config | Server | `POST /api/agent-configs` (admin): creates version 1; validates the price range and discount (clear messages before the database checks); names unique ignoring case | **Done** 2026-12-27 |
| M3.3 | New version and activation | Server | `POST /api/agent-configs/{id}/versions` (admin): copies the config with the submitted changes as the next version (R5); refused when nothing differs from the latest version; `PATCH /api/agent-configs/{id}` changes only `is_active` | **Done** 2026-12-27 |
| M3.4 | Configs list | Client | `lib/api/agent-configs.ts`; Settings → Agent configs tab: name, version, price range, discount, active badge | **Done** 2026-12-27 |
| M3.5 | Create form | Client | Form for a new config (admin), with field errors from the API | **Done** 2026-12-29 |
| M3.6 | Versions and activation | Client | Version history for one config, "new version" form prefilled with current values, activate/deactivate toggle | **Done** 2026-12-29 |

### M4 Leads & contacts

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M4.1 | Lead status service | Server | `change_lead_status(db, business, new_status, user, reason)`: checks the transition table, updates `lead_status` and writes `lead_status_history` in one transaction (R6). The caller commits. Every later module uses it | **Done** 2026-12-29 |
| M4.2 | List and view businesses | Server | `GET /api/businesses` (filter by `lead_status`, `city`, text search on name; paginated); `GET /api/businesses/{id}` with contacts and status history | **Done** 2026-12-29 |
| M4.3 | Create and edit a business | Server | `POST /api/businesses` (manual entry, starts as `discovered`); `PATCH /api/businesses/{id}` (details only, never `lead_status`) | Not started |
| M4.4 | Change status | Server | `POST /api/businesses/{id}/status` `{new_status, reason}` using M4.1; 409 with the allowed next statuses when the change is not allowed (M4.1 sends them as an object in `detail`, which `ApiError` on the client must learn to read); `GET /api/businesses/{id}/history` | Not started |
| M4.5 | Contacts | Server | `POST /api/businesses/{id}/contacts`, `PATCH /api/contacts/{id}`: E.164 phone check, one phone per business | Not started |
| M4.6 | Consent and do-not-contact | Server | `POST /api/contacts/{id}/consent` (status, note, timestamp); `POST /api/contacts/{id}/do-not-contact` (R2 for requests made outside a call; approval revoking is added in M7.4) | Not started |
| M4.7 | Leads list | Client | `lib/api/leads.ts`; Leads page on real data: filters, search, status badges, pagination; its sample data removed | Not started |
| M4.8 | Lead detail | Client | New page `/dashboard/leads/[id]`: business info, status history, buttons for the allowed next statuses (with reason) | Not started |
| M4.9 | Contacts panel | Client | On Lead detail: add/edit contacts, record consent, mark do-not-contact through `ConfirmDialog` | Not started |
| M4.10 | Add, edit and bulk actions | Client | "Add business" and edit forms; select rows on the Leads list to shortlist or reject several at once | Not started |

### M5 Lead discovery

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M5.1 | Sample discovery source | Server | `DiscoverySource` interface in `app/integrations/discovery.py` and the `sample` implementation: matches keyword (industry/name) and location (city) against `sample_businesses.json`; setting `DISCOVERY_SOURCE=sample` | Not started |
| M5.2 | Run a search | Server | `POST /api/searches` `{keyword, location}`: runs the source, reuses businesses by `source` + `external_id`, writes a `search_result` per business; status `pending → running → completed` or `failed` with `error` | Not started |
| M5.3 | Search history | Server | `GET /api/searches` (paginated) and `GET /api/searches/{id}` with results and each business's current status | Not started |
| M5.4 | Search form | Client | `lib/api/searches.ts`; Discover page on real data: keyword and location form, run, result count; its sample data removed | Not started |
| M5.5 | Results and history | Client | Result list linking to Lead detail; list of past searches | Not started |

### M6 Business analysis

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M6.1 | Rule-based analyser | Server | `BusinessAnalyzer` interface in `app/integrations/analysis.py` and the `rules` stub (website/social presence → score, opportunities, evidence, limitations); setting `BUSINESS_ANALYZER=rules` | Not started |
| M6.2 | Analyse one business | Server | `POST /api/businesses/{id}/analyses` runs the analyser; a `discovered` lead becomes `analysed` (M4.1); `GET /api/businesses/{id}/analyses` | Not started |
| M6.3 | Analyse a search | Server | `POST /api/searches/{id}/analyse-all`: analyses every lead from the search that has no analysis yet | Not started |
| M6.4 | Analysis panel | Client | On Lead detail: score, opportunities, evidence and limitations, "Analyse" button | Not started |
| M6.5 | Scores in lists | Client | Score column on the Leads list; "Analyse all" on Discover results | Not started |

### M7 Call approvals

Build **M11.1** first: approvals send the first notifications.

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M7.1 | Request approval | Server | `POST /api/approvals` `{contact_id, agent_config_id, max_attempts, notes}`: requires a `shortlisted` lead, a `consented` contact that is not do-not-contact, and an active config; creates `pending` and notifies admins (`approval_needed`) | Not started |
| M7.2 | Decide | Server | `POST /api/approvals/{id}/approve` `{valid_until, max_attempts}`, `/reject` `{reason}`, `/revoke` (admin); approving moves the lead to `approved_for_calling` | Not started |
| M7.3 | List and expiry | Server | `GET /api/approvals?status=` (paginated); approvals past `valid_until` are saved as `expired` when read | Not started |
| M7.4 | Do-not-contact revokes | Server | Marking a contact do-not-contact (M4.6, later M8.4) revokes its open approvals (R2) | Not started |
| M7.5 | Request from Lead detail | Client | `lib/api/approvals.ts`; "Request call approval" on a contact: choose config, attempts, notes | Not started |
| M7.6 | Approvals page | Client | Approvals page on real data: Pending / Approved / Closed tabs; approve and reject dialogs (admin); its sample data removed | Not started |

### M8 Calling

The call lifecycle and its records, independent of who talks. In v1 the
operator places the call and logs it (`agent_mode = human`); the GPT-Live agent
(M14) will later use the same endpoints, so nothing here changes when it arrives.

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M8.1 | Create a call | Server | `POST /api/calls` `{approval_id}`: rule R1 checks, `attempt_number`, approval becomes `used` after the last attempt. Calls logged by a person need a `system_variant` value: add one (e.g. `human`) with a migration here | Not started |
| M8.2 | Start a call | Server | `POST /api/calls/{id}/start`: `in_progress`, `call_started` event, first agent turn = the config's `disclosure_text` in state `disclosure` (R3); lead → `contacted` | Not started |
| M8.3 | Record turns | Server | `POST /api/calls/{id}/turns` `{speaker, text, state, intent}`: saves a turn with its index and logs events with `offset_ms` (and `state_changed`). The operator uses it in v1; M14 posts the agent's transcript here later | Not started |
| M8.4 | Call rules | Server | Price/discount check on agent turns and on the call result (R4: `rule_blocked` event); do-not-contact ends the call and applies R2 with `dnc_source_call_id` | Not started |
| M8.5 | End a call | Server | `POST /api/calls/{id}/end` `{outcome, summary, quoted_price_pkr, discount_pct}`; `POST /api/calls/{id}/fail` `{failure_reason}` for no answer or busy | Not started |
| M8.6 | Call queue | Client | `lib/api/calls.ts`; Calling page on real data: approved contacts ready to call, start button; its sample data removed | Not started |
| M8.7 | Call console | Client | AI notice to read out first, transcript, current state, typing box with a caller/agent switch, call timer. A reserved, clearly labelled panel where the GPT-Live agent will appear (M14) | Not started |
| M8.8 | Outcome | Client | End-call dialog with outcome, summary, quoted price and discount; "no answer" / "busy" buttons; rule-blocked warnings | Not started |

### M9 Call records & extraction

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M9.1 | List and view calls | Server | `GET /api/calls` (filter by status, outcome, variant, date; paginated); `GET /api/calls/{id}` with turns and events | Not started |
| M9.2 | Latency figures | Server | TTFA and barge-in stop time per turn computed from `offset_ms` (data dictionary definitions); empty until the live agent (M14) records audio events | Not started |
| M9.3 | Keyword extractor | Server | `RequirementExtractor` interface in `app/integrations/extraction.py` and the `keyword` stub (schema v1, unknowns as `"unknown"`); `POST /api/calls/{id}/extractions` | Not started |
| M9.4 | Confirm requirements | Server | `POST /api/extractions/{id}/confirm` `{confirmed_fields}` (R9); interested outcome → lead `qualified` and a `lead_qualified` notification | Not started |
| M9.5 | Calls list | Client | Calls page on real data: filters, outcome and variant badges; its sample data removed | Not started |
| M9.6 | Call detail | Client | New page `/dashboard/calls/[id]`: transcript, event timeline, latency figures, links to lead and approval | Not started |
| M9.7 | Requirements review | Client | Extraction next to an editable confirmation form; "Run extractor" button | Not started |

### M10 Follow-ups & meetings

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M10.1 | Follow-ups | Server | `GET/POST /api/follow-ups`, `PATCH /api/follow-ups/{id}`, `POST /api/follow-ups/{id}/complete`; a callback moves the lead to `callback_scheduled` (R10) | Not started |
| M10.2 | Meetings | Server | `GET/POST /api/meetings`, `PATCH /api/meetings/{id}` (status `proposed`) | Not started |
| M10.3 | Confirm and cancel meetings | Server | `POST /api/meetings/{id}/confirm`: overlap check (409; database also refuses on PostgreSQL, R7), lead → `meeting_booked`, `meeting_booked` notification; `POST /api/meetings/{id}/cancel` | Not started |
| M10.4 | Follow-ups on Schedule | Client | `lib/api/schedule.ts`; Schedule page replaces its placeholder: due, overdue and upcoming follow-ups, complete action | Not started |
| M10.5 | Meetings on Schedule | Client | Upcoming meetings list with confirm and cancel | Not started |
| M10.6 | Scheduling actions | Client | "Schedule callback" and "Book meeting" on Lead detail and Call detail | Not started |

### M11 Notifications

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M11.1 | Notification helper | Server | `notify(db, user_ids or role, type, message, call_id, business_id)`: the only way to create notifications. **Build before M7** | Not started |
| M11.2 | Notification endpoints | Server | `GET /api/notifications?unread=true` (paginated), `POST /api/notifications/{id}/read`, `POST /api/notifications/read-all` | Not started |
| M11.3 | Header bell | Client | `lib/api/notifications.ts`; bell with unread count and dropdown linking to the lead or call | Not started |
| M11.4 | Remaining types | Server | Send `call_failed` and `dnc_recorded` from M8; `callback_due` comes from the M13.2 job | Not started |

### M12 Overview dashboard

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M12.1 | Overview data | Server | `GET /api/overview`: leads by status (funnel), pending approvals, calls by outcome and variant, callbacks due today, next meetings | Not started |
| M12.2 | Stats and funnel | Client | Overview page on real data: stat cards and funnel; its sample numbers removed | Not started |
| M12.3 | Today panels | Client | Callbacks due today and next meetings, linking to Schedule | Not started |

### M13 Compliance & retention

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M13.1 | Do-not-contact list | Server | `GET /api/contacts?do_not_contact=true` (paginated) with the request date, reason and source call | Not started |
| M13.2 | Scheduled jobs | Server | `python -m app.jobs.expire_approvals` and `python -m app.jobs.callback_due_notifications`; each records when it last ran | Not started |
| M13.3 | Retention clean-up | Server | `python -m app.jobs.retention_cleanup`: deletes calls past `retention_until` with their turns, events, extractions and recordings. Closing a lead sets the date on its calls and reopening it clears the date (D-022) | Not started |
| M13.4 | Compliance tab | Client | Settings → Compliance: do-not-contact list, retention settings, when each job last ran | Not started |

### M14 Calling agent (GPT-Live): reserved

Not built in v1 (decision D-019). This slot keeps the agent's place in the plan
so the rest of the application is built around it. The rows are an outline to
be refined when the work starts; check O-9 and O-10 first.

| ID | Sub-module | Layer | Delivers | Status |
|---|---|---|---|---|
| M14.1 | Agent interface | Server | `CallingAgent` interface in `app/integrations/calling_agent.py` and the GPT-Live implementation: session setup from the call's agent config (persona, offer, price limits, AI notice first) | *Reserved* |
| M14.2 | Live audio | Both | Browser microphone and speaker connected to the live session (browser demo; phone line depends on O-3) | *Reserved* |
| M14.3 | Transcript and events | Server | The agent's and caller's turns, state changes and timing events saved through M8.3, so call records and latency figures (M9.2) fill in | *Reserved* |
| M14.4 | Rules and takeover | Both | R3 and R4 enforced on live replies, do-not-contact ends the call (M8.4); "Take over" hands the call to the operator (`agent_mode = human`) | *Reserved* |
| M14.5 | Agent panel | Client | The reserved panel in the call console (M8.7) becomes the live agent view: who is speaking, current state, takeover button | *Reserved* |

## Frontend pages after v1

| Route | Built in |
|---|---|
| `/dashboard` | M12.2, M12.3 |
| `/dashboard/discover` | M5.4, M5.5 |
| `/dashboard/leads`, `/dashboard/leads/[id]` | M4.7-M4.10, M6.4, M6.5 |
| `/dashboard/approvals` | M7.6 |
| `/dashboard/calling` | M8.6-M8.8 (M14.5 later) |
| `/dashboard/calls`, `/dashboard/calls/[id]` | M9.5-M9.7 |
| `/dashboard/schedule` | M10.4-M10.6 |
| `/dashboard/settings` (Users, Agent configs, Compliance) | M2.4-M2.6, M3.4-M3.6, M13.4 |
