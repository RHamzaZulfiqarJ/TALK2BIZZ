import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

# Must match app.models.values.LEAD_STATUSES (checked in tests/test_businesses.py).
LeadStatus = Literal[
    "discovered", "analysed", "shortlisted", "rejected", "approved_for_calling",
    "contacted", "callback_scheduled", "qualified", "meeting_booked",
    "not_interested", "do_not_contact", "closed",
]


class BusinessResponse(BaseModel):
    """A business as shown in lists (docs/database/data-dictionary.md, businesses)."""

    id: uuid.UUID
    name: str
    industry: str | None
    description: str | None
    address: str | None
    city: str | None
    country: str
    website_url: str | None
    social_media_url: str | None
    source: str | None
    lead_status: LeadStatus
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ContactResponse(BaseModel):
    id: uuid.UUID
    business_id: uuid.UUID
    name: str | None
    role: str
    phone: str | None
    email: str | None
    is_decision_maker: bool
    consent_status: str
    consent_recorded_at: datetime | None
    consent_note: str | None
    recording_consent: bool
    do_not_contact: bool
    dnc_requested_at: datetime | None
    dnc_reason: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StatusChangeResponse(BaseModel):
    """One row of lead_status_history. `changed_by` is null when the system made the change."""

    id: uuid.UUID
    previous_status: LeadStatus | None
    new_status: LeadStatus
    reason: str | None
    changed_at: datetime
    changed_by: uuid.UUID | None
    changed_by_name: str | None


class BusinessDetailResponse(BusinessResponse):
    """One business with its contacts and its status history (newest first)."""

    contacts: list[ContactResponse]
    status_history: list[StatusChangeResponse]


class BusinessCreate(BaseModel):
    name: str
    industry: str | None = None
    description: str | None = None
    address: str | None = None
    city: str | None = None
    country: str = "PK"
    website_url: str | None = None
    social_media_url: str | None = None


class BusinessUpdate(BaseModel):
    name: str | None = None
    industry: str | None = None
    description: str | None = None
    address: str | None = None
    city: str | None = None
    country: str | None = None
    website_url: str | None = None
    social_media_url: str | None = None
