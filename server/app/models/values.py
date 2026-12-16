"""Allowed values for status/type columns.

Each tuple becomes a CHECK constraint (docs/conventions.md, D-007) and must match
docs/database/data-dictionary.md; tests/test_docs_sync.py checks that it does.
"""

from sqlalchemy import CheckConstraint

USER_ROLES = ("admin", "operator")

LEAD_STATUSES = (
    "discovered", "analysed", "shortlisted", "rejected", "approved_for_calling",
    "contacted", "callback_scheduled", "qualified", "meeting_booked",
    "not_interested", "do_not_contact", "closed",
)

CONTACT_ROLES = ("owner", "manager", "staff", "main_line", "unknown")
CONSENT_STATUSES = ("unknown", "consented", "declined", "withdrawn")

SEARCH_STATUSES = ("pending", "running", "completed", "failed")
ANALYSIS_STATUSES = ("pending", "completed", "failed")

APPROVAL_STATUSES = ("pending", "approved", "rejected", "expired", "revoked", "used")

CALL_STATUSES = (
    "queued", "ringing", "in_progress", "completed", "no_answer", "busy", "failed", "cancelled",
)
CALL_OUTCOMES = ("interested", "not_interested", "callback", "do_not_contact", "unclear")
SYSTEM_VARIANTS = ("baseline_a", "baseline_b", "proposed")
CALL_CHANNELS = ("browser", "sip")
CALL_DIRECTIONS = ("outbound", "inbound")
AGENT_MODES = ("ai", "human")

SPEAKERS = ("agent", "caller")
CALL_STATES = (
    "opening", "disclosure", "pitch", "discovery", "objection", "negotiation", "close", "wrap_up",
)
CALLER_INTENTS = (
    "interested", "price_objection", "busy", "already_has_solution", "needs_someone_else",
    "callback_request", "do_not_contact", "question", "off_topic", "other",
)
CALL_EVENT_TYPES = (
    "call_started", "call_ended", "speech_start", "speech_end", "turn_end",
    "asr_partial", "asr_final", "llm_first_token", "llm_done", "tts_first_chunk",
    "first_audio_played", "playback_finished", "barge_in", "playback_stopped",
    "generation_cancelled", "state_changed", "rule_blocked", "human_takeover", "error",
)

FOLLOW_UP_TYPES = ("callback", "task")
FOLLOW_UP_STATUSES = ("open", "done", "cancelled")
MEETING_STATUSES = ("proposed", "confirmed", "cancelled", "completed")
NOTIFICATION_TYPES = (
    "approval_needed", "lead_qualified", "callback_due", "meeting_booked", "call_failed",
    "dnc_recorded",
)


def one_of(column: str, values: tuple[str, ...]) -> CheckConstraint:
    """CHECK that `column` holds one of `values` (NULL passes; use nullable=False to forbid it).

    Named ck_<table>_<column>_allowed by the naming convention.
    """
    allowed = ", ".join(f"'{value}'" for value in values)
    return CheckConstraint(f"{column} IN ({allowed})", name=f"{column}_allowed")
