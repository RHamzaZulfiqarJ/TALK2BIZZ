"""Calls: approvals, call attempts, turns, timed events and extracted requirements."""

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)

from app.database import Base
from app.models.mixins import CreatedAtMixin, JSONType, TimestampMixin, fk, utc_timestamp, uuid_pk
from app.models.values import (
    AGENT_MODES,
    APPROVAL_STATUSES,
    CALL_CHANNELS,
    CALL_DIRECTIONS,
    CALL_EVENT_TYPES,
    CALL_OUTCOMES,
    CALL_STATES,
    CALL_STATUSES,
    CALLER_INTENTS,
    SPEAKERS,
    SYSTEM_VARIANTS,
    one_of,
)


class CallApproval(TimestampMixin, Base):
    """Permission to call one contact, up to max_attempts times before valid_until (R1)."""

    __tablename__ = "call_approvals"
    __table_args__ = (
        one_of("status", APPROVAL_STATUSES),
        CheckConstraint("max_attempts >= 1", name="max_attempts_positive"),
        CheckConstraint(
            "status <> 'approved' OR (decided_by IS NOT NULL AND decided_at IS NOT NULL "
            "AND valid_until IS NOT NULL)",
            name="approved_is_complete",
        ),
        CheckConstraint(
            "status <> 'rejected' OR rejection_reason IS NOT NULL",
            name="rejected_has_reason",
        ),
    )

    id = uuid_pk()
    contact_id = fk("contacts.id", ondelete="CASCADE")
    # Config pinned for every call this approval allows (R5).
    agent_config_id = fk("agent_configs.id", index=False)
    requested_by = fk("users.id", nullable=True, index=False)
    decided_by = fk("users.id", nullable=True, index=False)
    status = Column(String(20), nullable=False, default="pending", server_default="pending", index=True)
    decided_at = utc_timestamp()
    valid_until = utc_timestamp()
    max_attempts = Column(Integer, nullable=False, default=1, server_default="1")
    rejection_reason = Column(Text)
    notes = Column(Text)


class Call(TimestampMixin, Base):
    """One call attempt. Always made under an approval (R1)."""

    __tablename__ = "calls"
    __table_args__ = (
        UniqueConstraint("approval_id", "attempt_number"),
        one_of("system_variant", SYSTEM_VARIANTS),
        one_of("channel", CALL_CHANNELS),
        one_of("direction", CALL_DIRECTIONS),
        one_of("status", CALL_STATUSES),
        one_of("agent_mode", AGENT_MODES),
        one_of("outcome", CALL_OUTCOMES),
        CheckConstraint("attempt_number >= 1", name="attempt_number_positive"),
        CheckConstraint("quoted_price_pkr >= 0", name="quoted_price_not_negative"),
        CheckConstraint("discount_pct BETWEEN 0 AND 100", name="discount_pct_range"),
        CheckConstraint("ended_at >= started_at", name="ends_after_start"),
        CheckConstraint(
            "agent_mode <> 'human' OR (taken_over_by IS NOT NULL AND takeover_at IS NOT NULL)",
            name="takeover_is_complete",
        ),
        # Audio is stored only with the caller's recording consent (FR-C4, R8).
        CheckConstraint(
            "recording_uri IS NULL OR recording_consent_confirmed",
            name="recording_needs_consent",
        ),
    )

    id = uuid_pk()
    approval_id = fk("call_approvals.id", index=False)
    contact_id = fk("contacts.id")
    attempt_number = Column(Integer, nullable=False)
    system_variant = Column(String(20), nullable=False)
    # {"asr": ..., "llm": ..., "tts": ..., "turn_end": ...}: pinned names and revisions.
    model_versions = Column(JSONType, nullable=False, default=dict)
    channel = Column(String(10), nullable=False, default="browser", server_default="browser")
    direction = Column(String(10), nullable=False, default="outbound", server_default="outbound")
    provider_call_id = Column(String(100))
    status = Column(String(20), nullable=False, default="queued", server_default="queued", index=True)
    agent_mode = Column(String(10), nullable=False, default="ai", server_default="ai")
    taken_over_by = fk("users.id", nullable=True, index=False)
    takeover_at = utc_timestamp()
    started_at = utc_timestamp()
    ended_at = utc_timestamp()
    outcome = Column(String(20))
    summary = Column(Text)
    quoted_price_pkr = Column(Integer)
    discount_pct = Column(Numeric(5, 2))
    failure_reason = Column(Text)
    recording_uri = Column(Text)
    recording_consent_confirmed = Column(Boolean, nullable=False, default=False, server_default="false")
    retention_until = utc_timestamp()


class CallTurn(CreatedAtMixin, Base):
    """One utterance by the agent or the caller (FR-E3, FR-B3)."""

    __tablename__ = "call_turns"
    __table_args__ = (
        UniqueConstraint("call_id", "turn_index"),
        one_of("speaker", SPEAKERS),
        one_of("state", CALL_STATES),
        one_of("intent", CALLER_INTENTS),
        CheckConstraint("turn_index >= 0", name="turn_index_not_negative"),
        CheckConstraint("asr_confidence BETWEEN 0 AND 1", name="asr_confidence_range"),
        CheckConstraint("ended_at >= started_at", name="ends_after_start"),
        CheckConstraint("speaker = 'caller' OR intent IS NULL", name="intent_only_for_caller"),
        CheckConstraint("speaker = 'agent' OR spoken_text IS NULL", name="spoken_text_only_for_agent"),
    )

    id = uuid_pk()
    call_id = fk("calls.id", ondelete="CASCADE", index=False)
    turn_index = Column(Integer, nullable=False)
    speaker = Column(String(10), nullable=False)
    state = Column(String(20))
    # Caller: final ASR transcript. Agent: the generated reply.
    text = Column(Text, nullable=False)
    # Agent only: the words actually played before any interruption.
    spoken_text = Column(Text)
    intent = Column(String(30))
    asr_confidence = Column(Numeric(4, 3))
    was_interrupted = Column(Boolean, nullable=False, default=False, server_default="false")
    started_at = utc_timestamp()
    ended_at = utc_timestamp()


class CallEvent(Base):
    """Append-only timing log (FR-O3). Latency is computed from offset_ms."""

    __tablename__ = "call_events"
    __table_args__ = (
        one_of("event_type", CALL_EVENT_TYPES),
        CheckConstraint("offset_ms >= 0", name="offset_ms_not_negative"),
        Index("ix_call_events_call_id_offset_ms", "call_id", "offset_ms"),
    )

    id = uuid_pk()
    call_id = fk("calls.id", ondelete="CASCADE", index=False)
    turn_id = fk("call_turns.id", nullable=True, ondelete="SET NULL", index=False)
    event_type = Column(String(30), nullable=False)
    occurred_at = utc_timestamp(nullable=False)
    # Milliseconds since call start, from a monotonic clock.
    offset_ms = Column(Integer, nullable=False)
    payload = Column(JSONType)


class CallExtraction(CreatedAtMixin, Base):
    """Structured requirements from a call (FR-E2). AI output and human confirmation kept apart (R9)."""

    __tablename__ = "call_extractions"
    __table_args__ = (
        one_of("outcome", CALL_OUTCOMES),
        CheckConstraint(
            "(confirmed_fields IS NULL AND confirmed_by IS NULL AND confirmed_at IS NULL) OR "
            "(confirmed_fields IS NOT NULL AND confirmed_by IS NOT NULL AND confirmed_at IS NOT NULL)",
            name="confirmation_is_complete",
        ),
    )

    id = uuid_pk()
    call_id = fk("calls.id", ondelete="CASCADE")
    schema_version = Column(String(20), nullable=False)
    model_version = Column(String(100), nullable=False)
    outcome = Column(String(20), nullable=False)
    # Fields not stated on the call hold the string "unknown" (FR-E4).
    fields = Column(JSONType, nullable=False)
    confirmed_fields = Column(JSONType)
    confirmed_by = fk("users.id", nullable=True, index=False)
    confirmed_at = utc_timestamp()
