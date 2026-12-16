# Entity-relationship diagram (v2)

Revised 2026-12-16. Replaces the November 2026 class diagram and ERD images
(`docs/diagrams/superseded-2026-11/` in the workspace). Naming follows
[conventions.md](../conventions.md); allowed values and rules are in the
[data dictionary](data-dictionary.md).

**Status:** all 17 tables are implemented as SQLAlchemy models in
`server/app/models/` and created by migrations `7c1f2a9d4b3e` (users, sessions),
`5b8e2c4d6f10` (the CRM tables) and `a3d5e7f9b1c2` (meeting overlap rule).
`server/tests/test_docs_sync.py` fails if this diagram and the models list
different tables or columns, so update both in the same commit.

GitHub renders the Mermaid diagram below. In VS Code, use a Mermaid preview
extension.

```mermaid
erDiagram
    users ||--o| user_sessions : "signs in with"
    users ||--o{ business_searches : runs
    business_searches ||--o{ search_results : returns
    businesses ||--o{ search_results : "appears in"
    businesses ||--o{ business_analyses : "analysed in"
    businesses ||--o{ lead_status_history : "status tracked in"
    users |o--o{ lead_status_history : changes
    businesses ||--o{ contacts : has
    users ||--o{ agent_configs : creates
    contacts ||--o{ call_approvals : "approved for"
    agent_configs ||--o{ call_approvals : "governs"
    users |o--o{ call_approvals : decides
    call_approvals ||--o{ calls : authorises
    contacts ||--o{ calls : receives
    users |o--o{ calls : "takes over"
    calls ||--o{ call_turns : contains
    calls ||--o{ call_events : logs
    call_turns |o--o{ call_events : "timed by"
    calls ||--o{ call_extractions : produces
    users |o--o{ call_extractions : confirms
    calls |o--o{ contacts : "records DNC for"
    businesses ||--o{ follow_ups : has
    contacts |o--o{ follow_ups : "is target of"
    calls |o--o{ follow_ups : prompts
    users ||--o{ follow_ups : "is assigned"
    businesses ||--o{ meetings : has
    contacts ||--o{ meetings : attends
    calls |o--o{ meetings : books
    users ||--o{ meetings : organises
    users ||--o{ notifications : receives
    calls |o--o{ notifications : "is subject of"
    businesses |o--o{ notifications : "is subject of"

    users {
        uuid id PK
        string first_name
        string last_name
        string email UK "stored lowercase"
        string password_hash "Argon2"
        string role "admin | operator"
        bool is_active
        timestamptz deleted_at "soft delete"
        timestamptz created_at
        timestamptz updated_at
    }

    user_sessions {
        uuid id PK
        uuid user_id FK,UK "one session per user"
        string token_hash UK "SHA-256 of cookie token"
        timestamptz created_at
        timestamptz expires_at
        timestamptz revoked_at
    }

    businesses {
        uuid id PK
        string name
        string industry
        text description
        text address
        string city
        string country "ISO code, default PK"
        string website_url
        string social_media_url
        string source "UK with external_id"
        string external_id "provider place ID"
        string lead_status "current status; history in lead_status_history"
        timestamptz created_at
        timestamptz updated_at
    }

    contacts {
        uuid id PK
        uuid business_id FK
        string name "nullable"
        string role "owner | manager | staff | main_line | unknown"
        string phone "E.164; UK with business_id"
        string email
        bool is_decision_maker
        string consent_status "unknown | consented | declined | withdrawn"
        timestamptz consent_recorded_at
        text consent_note "how and where consent was given"
        bool recording_consent
        bool do_not_contact
        timestamptz dnc_requested_at
        uuid dnc_source_call_id FK "call where DNC was requested"
        text dnc_reason
        timestamptz retention_until
        timestamptz created_at
        timestamptz updated_at
    }

    business_searches {
        uuid id PK
        uuid created_by FK
        string keyword
        string location
        string source_scope
        string status "pending | running | completed | failed"
        timestamptz started_at
        timestamptz completed_at
        text error
        timestamptz created_at
        timestamptz updated_at
    }

    search_results {
        uuid id PK
        uuid search_id FK "UK with business_id"
        uuid business_id FK
        string source
        text source_record_url
        int result_rank
        jsonb raw_payload "evidence as returned by the source"
        timestamptz created_at
    }

    business_analyses {
        uuid id PK
        uuid business_id FK
        string status "pending | completed | failed"
        string model_name
        string model_version
        string prompt_version
        text business_profile
        jsonb products_services
        jsonb strengths
        jsonb weaknesses_or_risks
        jsonb opportunities
        jsonb evidence_sources
        numeric opportunity_score "0-100"
        text confidence_or_limitations
        timestamptz analyzed_at
        timestamptz created_at
        timestamptz updated_at
    }

    lead_status_history {
        uuid id PK
        uuid business_id FK
        uuid changed_by FK "null when the system changed it"
        string previous_status
        string new_status
        text reason
        timestamptz changed_at
    }

    agent_configs {
        uuid id PK
        string name "UK with version"
        int version "immutable: edits create a new version"
        string persona_name
        string organisation_name
        text offering_summary
        text disclosure_text "AI notice spoken first (FR-C1)"
        int min_price_pkr
        int max_price_pkr
        numeric max_discount_pct
        text script_goals
        bool is_active
        uuid created_by FK
        timestamptz created_at
    }

    call_approvals {
        uuid id PK
        uuid contact_id FK
        uuid agent_config_id FK "config pinned for every call it allows"
        uuid requested_by FK "nullable"
        uuid decided_by FK "nullable while pending"
        string status "pending | approved | rejected | expired | revoked | used"
        timestamptz decided_at
        timestamptz valid_until
        int max_attempts
        text rejection_reason
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    calls {
        uuid id PK
        uuid approval_id FK "required: no call without approval"
        uuid contact_id FK
        int attempt_number "UK with approval_id"
        string system_variant "baseline_a | baseline_b | proposed"
        jsonb model_versions "asr, llm, tts, turn_end versions"
        string channel "browser | sip"
        string direction "outbound | inbound"
        string provider_call_id "nullable; no provider for browser calls"
        string status "queued | ringing | in_progress | completed | no_answer | busy | failed | cancelled"
        string agent_mode "ai | human"
        uuid taken_over_by FK "nullable"
        timestamptz takeover_at
        timestamptz started_at
        timestamptz ended_at
        string outcome "interested | not_interested | callback | do_not_contact | unclear"
        text summary
        int quoted_price_pkr
        numeric discount_pct
        text failure_reason
        text recording_uri "only with recording consent"
        bool recording_consent_confirmed
        timestamptz retention_until
        timestamptz created_at
        timestamptz updated_at
    }

    call_turns {
        uuid id PK
        uuid call_id FK "UK with turn_index"
        int turn_index
        string speaker "agent | caller"
        string state "call state machine state during the turn"
        text text "caller: final ASR; agent: generated reply"
        text spoken_text "agent only: words actually played (FR-B3)"
        string intent "caller only, see data dictionary"
        numeric asr_confidence
        bool was_interrupted
        timestamptz started_at
        timestamptz ended_at
        timestamptz created_at
    }

    call_events {
        uuid id PK
        uuid call_id FK
        uuid turn_id FK "nullable"
        string event_type "see data dictionary"
        timestamptz occurred_at "wall clock, microseconds"
        int offset_ms "monotonic ms since call start, for latency"
        jsonb payload
    }

    call_extractions {
        uuid id PK
        uuid call_id FK
        string schema_version
        string model_version
        string outcome
        jsonb fields "AI-extracted; unstated fields = unknown (FR-E4)"
        jsonb confirmed_fields "set only by a human"
        uuid confirmed_by FK "nullable"
        timestamptz confirmed_at
        timestamptz created_at
    }

    follow_ups {
        uuid id PK
        uuid business_id FK
        uuid contact_id FK "nullable"
        uuid source_call_id FK "nullable"
        uuid assigned_to FK
        string type "callback | task"
        timestamptz due_at
        string status "open | done | cancelled"
        text reason
        text notes
        timestamptz completed_at
        timestamptz created_at
        timestamptz updated_at
    }

    meetings {
        uuid id PK
        uuid business_id FK
        uuid contact_id FK
        uuid source_call_id FK "nullable"
        uuid organiser_id FK
        timestamptz starts_at
        timestamptz ends_at "after starts_at"
        string status "proposed | confirmed | cancelled | completed"
        text location "address or meeting link"
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    notifications {
        uuid id PK
        uuid user_id FK
        string type "see data dictionary"
        text message
        uuid call_id FK "nullable"
        uuid business_id FK "nullable"
        timestamptz created_at
        timestamptz read_at
    }
```

## What changed from the November 2026 ERD

| Change | Why |
|---|---|
| `Admin` → `users` with a `role` column; `user_sessions` added | Matches the implemented login tables; one table for every person who signs in |
| UUID keys, snake_case columns without prefixes everywhere | One key type and one naming style ([conventions](../conventions.md)) |
| New `contacts` table; phone, email, consent and do-not-contact moved there from `businesses` | Calls reach a person, not a business. Consent (FR-C3), recording consent (FR-C4) and DNC (FR-C2) are per person, with who/when/which call |
| `businesses.interest_status` removed | Interest is the outcome of a call (`calls.outcome`), not a business attribute |
| `call_approvals` belongs to a contact; `calls.approval_id` is required | The old design needed a call row before approval. Now approval comes first and allows a set number of attempts |
| `call_turns` added; `calls.transcript` removed | Per-turn text, timing, interruption and spoken-vs-generated text (FR-E3, FR-B3) |
| `call_events` gets fixed types, `offset_ms` and `payload` | Latency and barge-in measurement from timestamps (FR-O3, NFR-1, NFR-2) |
| `call_extractions` added; `MeetingNote.requirements` removed | Structured requirements with unknowns (FR-E2, FR-E4), AI output kept separate from human-confirmed data |
| `agent_configs` added; `calls.system_variant` and `calls.model_versions` added | Operator limits (FR-O1, FR-D5) and reproducible baseline comparisons (SRS 9.2, NFR-9) |
| `MeetingNote` split into `meetings` (with `starts_at`/`ends_at`); `follow_ups` for callbacks only | The proposal separates callbacks from confirmed meetings and requires no double-booking |
| `businesses.source` + `external_id` unique | The same business returned by several searches is stored once |
| `opportunity_score` and model/prompt versions on `business_analyses` | Lead scoring and reproducible analysis |
| `retention_until` on `calls` and `contacts`; `created_at`/`read_at` on `notifications` | Privacy retention (NFR-7) and complete timestamps |
| `calls.duration_seconds` removed | Derived from `ended_at - started_at`; storing it twice lets the values disagree |
