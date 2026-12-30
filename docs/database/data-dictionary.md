# Data dictionary

Allowed values, status transitions and business rules for the tables in the
[ERD](erd.md). Every value list here becomes a `CHECK` constraint
([conventions](../conventions.md)). Change this file in the same commit as the
model and migration.

Requirement IDs (FR-…, NFR-…) refer to *SRS: Self-Trained Roman Urdu Voice Calling
Agent*.

## Value lists

### users
| Column | Values | Meaning |
|---|---|---|
| `role` | `admin` | Everything an operator can do, plus deciding call approvals, editing agent configs and managing users |
| | `operator` | Runs searches, reviews leads, views calls; cannot approve calls |

### businesses.lead_status
| Value | Meaning |
|---|---|
| `discovered` | Found by a search, not yet analysed |
| `analysed` | Analysis completed |
| `shortlisted` | A human marked it as a good prospect |
| `rejected` | A human decided not to pursue it |
| `approved_for_calling` | At least one contact has an approved, unexpired call approval |
| `contacted` | At least one call attempt has been made |
| `callback_scheduled` | An open `callback` follow-up exists |
| `qualified` | Interested and requirements captured; needs a human decision |
| `meeting_booked` | A confirmed meeting exists |
| `not_interested` | Declined on a call |
| `do_not_contact` | The business asked never to be called again (terminal) |
| `closed` | Work on this lead has finished |

### contacts
| Column | Values |
|---|---|
| `role` | `owner`, `manager`, `staff`, `main_line` (the listed business number), `unknown` |
| `consent_status` | `unknown`, `consented`, `declined`, `withdrawn` |

### business_searches.status, business_analyses.status
`pending`, `running` (searches only), `completed`, `failed`.

### call_approvals.status
| Value | Meaning |
|---|---|
| `pending` | Waiting for an admin |
| `approved` | Calls allowed until `valid_until`, up to `max_attempts` |
| `rejected` | Admin refused; `rejection_reason` required |
| `expired` | `valid_until` passed before all attempts were used |
| `revoked` | Withdrawn by an admin, or automatically on a DNC request |
| `used` | All `max_attempts` calls have been made |

### calls
| Column | Values |
|---|---|
| `status` | `queued`, `ringing`, `in_progress`, `completed`, `no_answer`, `busy`, `failed`, `cancelled` |
| `outcome` (FR-E1) | `interested`, `not_interested`, `callback`, `do_not_contact`, `unclear` |
| `system_variant` (SRS 9.2) | `baseline_a` (untuned ASR, prompted LLM, generic voice), `baseline_b` (untuned ASR, prompted LLM, zero-shot clone), `proposed` (tuned models) |
| `channel` | `browser`, `sip` |
| `direction` | `outbound`, `inbound` |
| `agent_mode` | `ai`, `human` (after takeover) |

`model_versions` JSON: `{"asr": "...", "llm": "...", "tts": "...", "turn_end": "..."}`,
with each value a pinned name plus revision or checkpoint hash.

### call_turns
| Column | Values |
|---|---|
| `speaker` | `agent`, `caller` |
| `state` (FR-D1) | `opening`, `disclosure`, `pitch`, `discovery`, `objection`, `negotiation`, `close`, `wrap_up` |
| `intent` (caller turns) | `interested`, `price_objection`, `busy`, `already_has_solution`, `needs_someone_else`, `callback_request`, `do_not_contact`, `question`, `off_topic`, `other` |

### call_events.event_type
| Value | Logged when |
|---|---|
| `call_started`, `call_ended` | Audio channel opens / closes |
| `speech_start`, `speech_end` | Voice activity detection fires (FR-A2) |
| `turn_end` | The turn-end detector decides the caller has finished (FR-A3) |
| `asr_partial`, `asr_final` | A partial or final transcript is ready (FR-S3) |
| `llm_first_token`, `llm_done` | Reply generation starts / finishes |
| `tts_first_chunk` | First synthesized audio chunk is ready |
| `first_audio_played` | First agent audio sample reaches the caller |
| `playback_finished` | Agent finished speaking without interruption |
| `barge_in` | Sustained caller speech while the agent talks (FR-B1) |
| `playback_stopped`, `generation_cancelled` | Barge-in handling completed (FR-B1, FR-B2) |
| `state_changed` | Call state machine moved; `payload` has `from` and `to` |
| `rule_blocked` | A reply broke a rule and was replaced by a safe sentence (FR-D5); `payload` says which rule |
| `human_takeover` | An operator took over the call (FR-O2) |
| `error` | Any component failure; `payload` has the component and message (NFR-6) |

**Latency definitions** (computed from `offset_ms`):
- **TTFA** (NFR-1) = `first_audio_played` − `turn_end` of the same turn.
- **Barge-in stop time** (NFR-2) = `playback_stopped` − `barge_in`.

### follow_ups, meetings, notifications
| Column | Values |
|---|---|
| `follow_ups.type` | `callback` (call the contact again), `task` (anything else) |
| `follow_ups.status` | `open`, `done`, `cancelled` |
| `meetings.status` | `proposed`, `confirmed`, `cancelled`, `completed` |
| `notifications.type` | `approval_needed`, `lead_qualified`, `callback_due`, `meeting_booked`, `call_failed`, `dnc_recorded` |

## Lead status transitions

A do-not-contact request is honoured from every status and is permanent (D-023).
Only these changes are allowed. Each one writes a `lead_status_history` row in the
same transaction (rule R6).

| From | Allowed next statuses |
|---|---|
| `discovered` | `analysed`, `rejected`, `do_not_contact`, `closed` |
| `analysed` | `shortlisted`, `rejected`, `do_not_contact`, `closed` |
| `shortlisted` | `approved_for_calling`, `rejected`, `do_not_contact`, `closed` |
| `rejected` | `shortlisted` (a human reconsidered), `do_not_contact`, `closed` |
| `approved_for_calling` | `contacted`, `shortlisted` (approval expired or revoked), `do_not_contact`, `closed` |
| `contacted` | `callback_scheduled`, `qualified`, `not_interested`, `do_not_contact`, `approved_for_calling` (new approval for another attempt), `closed` |
| `callback_scheduled` | `contacted`, `do_not_contact`, `closed` |
| `qualified` | `meeting_booked`, `not_interested`, `do_not_contact`, `closed` |
| `meeting_booked` | `qualified` (meeting cancelled), `do_not_contact`, `closed` |
| `not_interested` | `do_not_contact`, `closed` |
| `do_not_contact` | none (terminal) |
| `closed` | `shortlisted` (reopened by an admin, with a reason), `do_not_contact` |

## Call approval transitions

| From | To |
|---|---|
| `pending` | `approved`, `rejected` |
| `approved` | `expired`, `revoked`, `used` |
| `rejected`, `expired`, `revoked`, `used` | none (create a new approval instead) |

## Business rules

| ID | Rule | Enforced by | SRS |
|---|---|---|---|
| R1 | A call may start only if its approval is `approved`, `valid_until` is in the future, `attempt_number` ≤ `max_attempts`, the contact has `do_not_contact = false`, and (prototype) `consent_status = consented` | Calling service checks before dialing; `calls.approval_id NOT NULL`; unique (`approval_id`, `attempt_number`) | FR-C3 |
| R2 | A do-not-contact request ends the call at once. The contact gets `do_not_contact = true` with `dnc_requested_at`, `dnc_source_call_id` and `dnc_reason`; its open approvals become `revoked`. If the contact speaks for the business (owner, decision maker or main line), the lead moves to `do_not_contact` | Call state machine + one service function | FR-C2 |
| R3 | The agent's first turn is in state `disclosure` and speaks the config's `disclosure_text` before any pitch | State machine | FR-C1 |
| R4 | `quoted_price_pkr` must lie in the approval config's [`min_price_pkr`, `max_price_pkr`] and `discount_pct` ≤ `max_discount_pct`. Otherwise the reply is replaced (`rule_blocked` event) and the call is offered to a human | State machine + `CHECK` on `agent_configs` (min ≤ max, 0 ≤ discount ≤ 100) | FR-D5 |
| R5 | The content of an `agent_configs` row is never edited: a change creates a new `version`. Only `is_active` can be switched on an existing version. Calls point to the version their approval pinned | `app/controllers/agent_configs.py`; `PATCH` accepts only `is_active` | NFR-9 |
| R6 | `businesses.lead_status` changes only through one service function, which checks the transition table above and writes `lead_status_history` in the same transaction | `change_lead_status` in `app/controllers/businesses.py`. It does not commit: the caller does, so it can be one step of a larger change (e.g. R2) | |
| R7 | One organiser cannot have overlapping `confirmed` meetings; `ends_at > starts_at` | PostgreSQL exclusion constraint on (`organiser_id`, time range) where `status = 'confirmed'` (needs the `btree_gist` extension; migration `a3d5e7f9b1c2`) + `CHECK` | Proposal: no double booking |
| R8 | Call audio is stored (`recording_uri`) only when the caller was told and agreed (`recording_consent_confirmed`) | Calling service | FR-C4 |
| R9 | Extraction fields not stated on the call are the string `"unknown"`, never guessed. `confirmed_fields` is written only by a human | Extractor + API | FR-E4 |
| R10 | Callbacks are `follow_ups` with `type = callback`; only agreed appointments are `meetings` | Service layer | Proposal |
| R11 | The workspace always keeps at least one active admin. Admins cannot change their own role or active state, or remove their own account. Deactivating or removing a user ends their session at once; reactivating does not bring the old session back. Removal is a soft delete (`deleted_at`): the user is hidden and cannot sign in, and their email stays taken | `app/controllers/users.py` (locks the active admin rows while checking, so two simultaneous demotions cannot both succeed) | NFR-8 |

## Deleting rows

What happens to related rows when a row is deleted (the `ON DELETE` rule of each
foreign key):

| Relationship | Rule | Effect |
|---|---|---|
| Owned children: contacts, search results, analyses and status history of a business; results of a search; turns, events and extractions of a call; approvals of a contact; follow-ups and meetings of a business; meetings of a contact; a user's notifications and session | `CASCADE` | Deleted with their parent |
| Optional links: `contacts.dnc_source_call_id`, `follow_ups.contact_id` and `source_call_id`, `meetings.source_call_id`, `notifications.call_id` and `business_id`, `call_events.turn_id` | `SET NULL` | The link is cleared, the row stays |
| References to `users` (except notifications and sessions), `agent_configs`, and `calls.approval_id` / `calls.contact_id` | default (`NO ACTION`) | The delete is refused while referencing rows exist |

Consequences:
- Users are never hard-deleted: set `deleted_at` instead.
- A contact or business that has calls cannot be deleted until its calls are
  removed. Calls are evidence; only the retention job deletes them (after
  `retention_until`), and their turns, events and extractions go with them.
- Agent configs are never deleted while an approval uses them (R5).

## Checks enforced by the database

Besides the value lists, these `CHECK` constraints reject bad rows on insert or update:

| Table | Check |
|---|---|
| `contacts` | Consent `consented` needs `consent_recorded_at`; `do_not_contact` needs `dnc_requested_at`; phone is E.164 (PostgreSQL only) |
| `business_analyses` | `opportunity_score` between 0 and 100 |
| `agent_configs` | `version` ≥ 1; `min_price_pkr` ≥ 0 and ≤ `max_price_pkr`; `max_discount_pct` between 0 and 100 |
| `call_approvals` | `max_attempts` ≥ 1; `approved` needs `decided_by`, `decided_at`, `valid_until`; `rejected` needs `rejection_reason` |
| `calls` | `attempt_number` ≥ 1; price ≥ 0; discount 0-100; `ended_at` ≥ `started_at`; `agent_mode = human` needs `taken_over_by` and `takeover_at`; `recording_uri` needs `recording_consent_confirmed` (R8) |
| `call_turns` | `turn_index` ≥ 0; `asr_confidence` 0-1; `intent` only on caller turns; `spoken_text` only on agent turns |
| `call_events` | `offset_ms` ≥ 0 |
| `call_extractions` | `confirmed_fields`, `confirmed_by` and `confirmed_at` are all set or all empty (R9) |
| `follow_ups` | `done` needs `completed_at` |
| `meetings` | `ends_at` > `starts_at`; no overlapping confirmed meetings per organiser (R7, PostgreSQL only) |

Rules that need several rows or the current time (R1 approval validity, R2, R3, R4,
R6 transitions) are enforced in the service layer when the endpoints are built.

## call_extractions.fields: schema v1

Common fields, independent of what the agent sells:

| Field | Type | Notes |
|---|---|---|
| `outcome` | string | Same values as `calls.outcome` |
| `business_name` | string | As confirmed on the call |
| `decision_maker` | string | Name or role of who decides |
| `needs` | list of strings | Problems or goals the caller described |
| `requested_features` | list of strings | |
| `budget_pkr` | integer or `"unknown"` | |
| `timeline` | string | |
| `preferred_contact_time` | string | For callbacks |
| `special_requests` | string | |
| `offering_specific` | object | Automation fields: current process, tools in use ([decisions.md](../decisions.md), D-021) |

Bump `schema_version` whenever a field is added, renamed or retyped.

## Personal data and retention

| Data | Where | Who can see it | Kept until |
|---|---|---|---|
| Names, phone numbers, emails of contacts | `contacts` | Signed-in users | `contacts.retention_until` |
| Call audio | Private storage, referenced by `calls.recording_uri` | Signed-in users | `calls.retention_until` |
| Transcripts and extracted requirements | `call_turns`, `call_extractions` | Signed-in users | Deleted with the call at `calls.retention_until` |
| Consent and DNC records | `contacts` | Signed-in users | Kept while the contact exists. DNC flags are never deleted early: they stop future calls |

Rules:
- Call audio and transcripts exist only for consenting test participants (NFR-7).
- Row-level security is on for every table (D-018), so Supabase's public REST API
  returns no rows; only the backend, connecting as the table owner, reads the data.
- Recordings go to private storage, never a public bucket or public URL.
- Logs and error messages must not contain transcripts, phone numbers or audio.
- A scheduled job deletes recordings, turns and extractions whose
  `retention_until` has passed. Call data is kept until
  its lead is closed ([decisions.md](../decisions.md), D-022).
- Voice model weights and training audio stay private (SRS section 10).
