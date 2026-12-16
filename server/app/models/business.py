"""Lead discovery: businesses, their contacts, searches, analyses and status history."""

from sqlalchemy import Boolean, CheckConstraint, Column, Integer, Numeric, String, Text, UniqueConstraint

from app.database import Base
from app.models.mixins import CreatedAtMixin, JSONType, TimestampMixin, fk, utc_timestamp, uuid_pk
from app.models.values import (
    ANALYSIS_STATUSES,
    CONSENT_STATUSES,
    CONTACT_ROLES,
    LEAD_STATUSES,
    SEARCH_STATUSES,
    one_of,
)


class Business(TimestampMixin, Base):
    __tablename__ = "businesses"
    __table_args__ = (
        # The same place returned by several searches is stored once.
        UniqueConstraint("source", "external_id"),
        one_of("lead_status", LEAD_STATUSES),
    )

    id = uuid_pk()
    name = Column(String(255), nullable=False)
    industry = Column(String(100))
    description = Column(Text)
    address = Column(Text)
    city = Column(String(100))
    country = Column(String(2), nullable=False, default="PK", server_default="PK")
    website_url = Column(Text)
    social_media_url = Column(Text)
    source = Column(String(50))
    external_id = Column(String(255))
    # Current status; every change is recorded in lead_status_history (rule R6).
    lead_status = Column(
        String(30), nullable=False, default="discovered", server_default="discovered", index=True
    )


class Contact(TimestampMixin, Base):
    """A person or phone line at a business. Consent and do-not-contact live here."""

    __tablename__ = "contacts"
    __table_args__ = (
        UniqueConstraint("business_id", "phone"),
        one_of("role", CONTACT_ROLES),
        one_of("consent_status", CONSENT_STATUSES),
        CheckConstraint(
            "consent_status <> 'consented' OR consent_recorded_at IS NOT NULL",
            name="consent_has_timestamp",
        ),
        CheckConstraint(
            "NOT do_not_contact OR dnc_requested_at IS NOT NULL",
            name="dnc_has_timestamp",
        ),
        CheckConstraint(
            r"phone ~ '^\+[1-9][0-9]{7,14}$'", name="phone_e164"
        ).ddl_if(dialect="postgresql"),
    )

    id = uuid_pk()
    business_id = fk("businesses.id", ondelete="CASCADE")
    name = Column(String(200))
    role = Column(String(20), nullable=False, default="unknown", server_default="unknown")
    phone = Column(String(16))
    email = Column(String(255))
    is_decision_maker = Column(Boolean, nullable=False, default=False, server_default="false")
    consent_status = Column(String(20), nullable=False, default="unknown", server_default="unknown")
    consent_recorded_at = utc_timestamp()
    consent_note = Column(Text)
    recording_consent = Column(Boolean, nullable=False, default=False, server_default="false")
    do_not_contact = Column(Boolean, nullable=False, default=False, server_default="false")
    dnc_requested_at = utc_timestamp()
    # contacts and calls reference each other, so this FK is added after both tables exist.
    dnc_source_call_id = fk("calls.id", nullable=True, ondelete="SET NULL", index=False, use_alter=True)
    dnc_reason = Column(Text)
    retention_until = utc_timestamp()


class BusinessSearch(TimestampMixin, Base):
    __tablename__ = "business_searches"
    __table_args__ = (one_of("status", SEARCH_STATUSES),)

    id = uuid_pk()
    created_by = fk("users.id")
    keyword = Column(String(200), nullable=False)
    location = Column(String(200), nullable=False)
    source_scope = Column(String(100))
    status = Column(String(20), nullable=False, default="pending", server_default="pending")
    started_at = utc_timestamp()
    completed_at = utc_timestamp()
    error = Column(Text)


class SearchResult(CreatedAtMixin, Base):
    __tablename__ = "search_results"
    __table_args__ = (UniqueConstraint("search_id", "business_id"),)

    id = uuid_pk()
    search_id = fk("business_searches.id", ondelete="CASCADE", index=False)
    business_id = fk("businesses.id", ondelete="CASCADE")
    source = Column(String(50), nullable=False)
    source_record_url = Column(Text)
    result_rank = Column(Integer)
    raw_payload = Column(JSONType)


class BusinessAnalysis(TimestampMixin, Base):
    __tablename__ = "business_analyses"
    __table_args__ = (
        one_of("status", ANALYSIS_STATUSES),
        CheckConstraint(
            "opportunity_score BETWEEN 0 AND 100", name="opportunity_score_range"
        ),
    )

    id = uuid_pk()
    business_id = fk("businesses.id", ondelete="CASCADE")
    status = Column(String(20), nullable=False, default="pending", server_default="pending")
    model_name = Column(String(100))
    model_version = Column(String(100))
    prompt_version = Column(String(50))
    business_profile = Column(Text)
    products_services = Column(JSONType)
    strengths = Column(JSONType)
    weaknesses_or_risks = Column(JSONType)
    opportunities = Column(JSONType)
    evidence_sources = Column(JSONType)
    opportunity_score = Column(Numeric(5, 2))
    confidence_or_limitations = Column(Text)
    analyzed_at = utc_timestamp()


class LeadStatusHistory(Base):
    """Append-only. Written in the same transaction as every lead_status change (R6)."""

    __tablename__ = "lead_status_history"
    __table_args__ = (
        one_of("previous_status", LEAD_STATUSES),
        one_of("new_status", LEAD_STATUSES),
    )

    id = uuid_pk()
    business_id = fk("businesses.id", ondelete="CASCADE")
    changed_by = fk("users.id", nullable=True, index=False)
    previous_status = Column(String(30))
    new_status = Column(String(30), nullable=False)
    reason = Column(Text)
    changed_at = utc_timestamp(nullable=False, default_now=True)
