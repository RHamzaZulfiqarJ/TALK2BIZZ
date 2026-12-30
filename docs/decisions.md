# Decisions log

Every decision that shapes the project, with its date and reason. Add new entries
at the end of the right section; never rewrite an accepted entry. If a decision
changes, add a new entry that supersedes the old one.

Status: **Accepted** (decided), **Proposed** (suggested, waiting for the team or
supervisor), **Open** (undecided, with who decides).

## Accepted

| ID | Date | Decision | Reason / consequence |
|---|---|---|---|
| D-001 | 2026-10-09 | The calling agent is a cascade: turn-end detection → streaming ASR → dialogue manager (state machine + reply model + extractor) → TTS → playback queue, with barge-in across it | Each stage can be trained, measured and swapped for a baseline (calling-agent SRS, section 3) |
| D-002 | 2026-10-09 | Speech and conversation models are trained or fine-tuned by the team. No hosted voice-agent or TTS/voice-cloning APIs in the core pipeline | Supervisor constraint (SRS 1.3). Open pretrained checkpoints are starting points and baselines |
| D-003 | 2026-11-29 | Stack: Next.js client, FastAPI server, PostgreSQL (Supabase) with SQLAlchemy and Alembic | Implemented in this repository |
| D-004 | 2026-12-16 | Database conventions: UUID primary keys, snake_case columns without table prefixes, timestamptz in UTC, integer PKR for money, named constraints. API field names equal column names | Changed while the database held only test accounts, when it was cheapest. See [conventions.md](conventions.md); migration `7c1f2a9d4b3e` |
| D-005 | 2026-12-16 | Roles are `admin` and `operator`. **Temporary:** every new account is created as `admin` | Keeps the current behaviour (anyone who registers has full access) until registration is restricted, see O-7 |
| D-006 | 2026-12-16 | Call approvals belong to a contact and allow a number of attempts. Every call row references its approval (`calls.approval_id` required) | Approval must exist before dialing; retries after no-answer stay covered by the same approval ([ERD](database/erd.md)) |
| D-007 | 2026-12-16 | Status and type columns are `varchar` with `CHECK` constraints, not PostgreSQL `ENUM` types | Easier to change in migrations. Values are listed in the [data dictionary](database/data-dictionary.md) |
| D-008 | 2026-12-16 | ERD v2 replaces the November 2026 class diagram and ERD images | Adds contacts, consent/DNC, per-turn transcripts, timed events, structured extractions, agent configs and system variants for evaluation ([what changed](database/erd.md#what-changed-from-the-november-2026-erd)) |
| D-009 | 2026-12-16 | One active session per user; signing in again ends the previous session | Existing behaviour kept; revisit if operators need several devices |
| D-010 | 2026-12-16 | All client routes are lowercase (`/login`, `/dashboard/...`) | Linux hosts are case-sensitive; mixed case had already caused broken links |
| D-011 | 2026-12-16 | Next.js pinned to 16.5.2; `shadcn` is a dev dependency | 16.4.4 had six security advisories; `npm audit` now reports none |
| D-012 | 2026-12-16 | The first 189 personal recordings, the F5-TTS pilot outputs, the public Urdu corpus and the vendored F5-TTS checkout were deleted. No model has been trained | Workspace clean-up; new recordings will follow the recording handbook |
| D-013 | 2026-12-16 | All ERD v2 tables are implemented as models with migrations. The meeting overlap rule (needs `btree_gist`) is a separate migration. Foreign keys follow the delete rules in the data dictionary | Database ready for the CRM endpoints; rules that only need one row are enforced by `CHECK` constraints, the rest in the service layer |
| D-014 | 2026-12-16 | `server/tests/test_docs_sync.py` fails when the ERD or data dictionary disagrees with the models | Keeps the documentation from drifting as the schema changes |
| D-015 | 2026-12-16 | Build v1 module by module ([modules.md](modules.md)), server first and then frontend. v1 delivers the structure and the full flow; AI steps (discovery source, analysis, conversation, extraction, speech) are stub implementations behind interfaces in `server/app/integrations/`. Calls in v1 are typed in a browser call console | Lets the flow be demonstrated before the models are trained; models are swapped in later without changing modules (NFR-10) |
| D-016 | 2026-12-16 | Discovery in v1 uses sample data only (fictional businesses in `server/app/data/sample_businesses.json`). Real business-data sources come in later versions | Resolves former open question O-8; cost and terms of use are reviewed when a real source is added |
| D-017 | 2026-12-16 | Modules are split into 81 small sub-modules ([modules.md](modules.md)). Each sub-module is one branch (`feature/m<module>.<n>-<name>`) and one pull request, and is marked Done in modules.md in that pull request | Steady, reviewable progress; teammates can take independent sub-modules in parallel |
| D-018 | 2026-12-16 | Row-level security is enabled on every table, with no policies (migration `c9e1f3a5b7d2`). The FastAPI server connects as the table owner and is unaffected; Supabase's REST API roles (`anon`, `authenticated`) see no rows. The app does not use the Supabase API | Before this, any holder of the project's public anon key could read users' emails and password hashes through Supabase's automatic API |
| D-019 | 2026-12-27 | The AI calling agent will be built later with GPT-Live, a live speech model that listens, replies and speaks in one session. It is not built in v1, not even as a stub: v1 calls are placed by a person and logged in the call console (M8), and the agent is the reserved module M14. Supersedes D-001 (the cascade pipeline) | Decided by the team. The CRM, approvals, call records and follow-ups are built now and do not depend on the agent. **Conflicts with D-002** (supervisor constraint: no hosted voice-agent APIs), so it needs the supervisor's agreement (O-9). Puts P-1 to P-3, O-4 and O-6 on hold. The plan now has 80 v1 sub-modules plus 5 reserved for M14 |
| D-020 | 2026-12-29 | Only admins create accounts, and new accounts are operators. An admin can promote someone in Settings → Users | Resolves O-7 and ends the temporary rule in D-005 once M2.7 is built. The first admin comes from the seed command |
| D-021 | 2026-12-29 | The agent sells business automation services, not websites | Resolves O-1. Sets the call script, the agent config's offer and the `offering_specific` extraction fields |
| D-022 | 2026-12-29 | Call data is kept until its lead is closed | Resolves O-5. Closing a lead makes its calls due for the clean-up job (M13.3); no `retention_until` is set while the lead is open |
| D-023 | 2026-12-29 | A lead can move to `do_not_contact` from every status, including `closed`, and stays there | A request not to be contacted must always be honoured. Before, it was refused for leads that were e.g. shortlisted or had a meeting booked |

## Proposed

| ID | Date | Proposal | Reason | Decides |
|---|---|---|---|---|
| P-1 | 2026-12-16 | Build the live call loop with untuned open models first; fine-tune afterwards and swap models in | Integration and latency are the biggest risks; the untuned loop is the Baseline A/B system the evaluation needs anyway, and its logs become training data | Team (on hold: D-019) |
| P-2 | 2026-12-16 | Run the voice agent as a separate Python (GPU) service. The browser streams audio to it over a WebSocket (WebRTC later), and it posts call results to the FastAPI backend | Keeps the latency-critical loop out of the CRM API | Team (on hold: D-019) |
| P-3 | 2026-12-16 | Use one base LLM with two LoRA adapters: one for replies, one for extraction | One model in GPU memory on an 8 GB card; the two are still measured separately as the SRS requires | Team, after the bake-off (on hold: D-019) |

## Open

| ID | Question | Why it matters | Decides |
|---|---|---|---|
| O-2 | Product name spelling: TALK2BIZ (proposal) or TALK2BIZZ (repository, app) | Report, UI and repository should match | Team |
| O-3 | Is a browser audio demo enough, or is a SIP/phone connection required? | Decides whether FR-A5 and `calls.channel = 'sip'` are in scope | Supervisor (SRS section 12) |
| O-4 | Which ASR, LLM and TTS checkpoints win the Phase 0 bake-off? | Fixes the model stack and the GPU memory budget | Team, from bake-off results (on hold: D-019) |
| O-6 | Which GPU runs the live demo: the 8 GB laptop or a lab/cloud GPU? | ASR, LLM and TTS must fit in memory together (NFR-11) | Team (on hold: D-019) |
| O-9 | Does the supervisor accept a hosted model (GPT-Live) for the calling agent, given D-002 (SRS 1.3)? If not, which parts must still be trained by the team (voice, reply model, extractor)? | D-019 depends on it, and it decides what the report evaluates and whether the voice dataset work continues | Supervisor |
| O-10 | GPT-Live in practice: cost per call minute, where call audio and transcripts are processed and kept, and how the AI notice and consent wording cover a third-party service | Affects the budget, privacy (NFR-7), retention (O-5) and the disclosure text in agent configs | Team, before M14 starts |
