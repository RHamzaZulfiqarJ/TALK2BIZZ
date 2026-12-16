"""Follow-ups (callbacks and tasks), meetings and notifications."""

from sqlalchemy import CheckConstraint, Column, String, Text, func, text
from sqlalchemy.dialects.postgresql import ExcludeConstraint

from app.database import Base
from app.models.mixins import CreatedAtMixin, TimestampMixin, fk, utc_timestamp, uuid_pk
from app.models.values import (
    FOLLOW_UP_STATUSES,
    FOLLOW_UP_TYPES,
    MEETING_STATUSES,
    NOTIFICATION_TYPES,
    one_of,
)


class FollowUp(TimestampMixin, Base):
    """Callbacks (type='callback') and other tasks. Agreed appointments are meetings (R10)."""

    __tablename__ = "follow_ups"
    __table_args__ = (
        one_of("type", FOLLOW_UP_TYPES),
        one_of("status", FOLLOW_UP_STATUSES),
        CheckConstraint("status <> 'done' OR completed_at IS NOT NULL", name="done_has_timestamp"),
    )

    id = uuid_pk()
    business_id = fk("businesses.id", ondelete="CASCADE")
    contact_id = fk("contacts.id", nullable=True, ondelete="SET NULL", index=False)
    source_call_id = fk("calls.id", nullable=True, ondelete="SET NULL", index=False)
    assigned_to = fk("users.id")
    type = Column(String(20), nullable=False)
    due_at = utc_timestamp(nullable=False)
    status = Column(String(20), nullable=False, default="open", server_default="open")
    reason = Column(Text)
    notes = Column(Text)
    completed_at = utc_timestamp()


class Meeting(TimestampMixin, Base):
    __tablename__ = "meetings"
    __table_args__ = (
        one_of("status", MEETING_STATUSES),
        CheckConstraint("ends_at > starts_at", name="ends_after_start"),
    )

    id = uuid_pk()
    business_id = fk("businesses.id", ondelete="CASCADE", index=False)
    contact_id = fk("contacts.id", ondelete="CASCADE")
    source_call_id = fk("calls.id", nullable=True, ondelete="SET NULL", index=False)
    organiser_id = fk("users.id", index=False)
    starts_at = utc_timestamp(nullable=False)
    ends_at = utc_timestamp(nullable=False)
    status = Column(String(20), nullable=False, default="proposed", server_default="proposed")
    location = Column(Text)
    notes = Column(Text)


# Rule R7: one organiser cannot have overlapping confirmed meetings.
# PostgreSQL only (needs the btree_gist extension, created in migration a3d5e7f9b1c2).
Meeting.__table__.append_constraint(
    ExcludeConstraint(
        (Meeting.__table__.c.organiser_id, "="),
        (func.tstzrange(Meeting.__table__.c.starts_at, Meeting.__table__.c.ends_at), "&&"),
        name="ex_meetings_organiser_overlap",
        using="gist",
        where=text("status = 'confirmed'"),
    ).ddl_if(dialect="postgresql")
)


class Notification(CreatedAtMixin, Base):
    __tablename__ = "notifications"
    __table_args__ = (one_of("type", NOTIFICATION_TYPES),)

    id = uuid_pk()
    user_id = fk("users.id", ondelete="CASCADE")
    type = Column(String(30), nullable=False)
    message = Column(Text, nullable=False)
    call_id = fk("calls.id", nullable=True, ondelete="SET NULL", index=False)
    business_id = fk("businesses.id", nullable=True, ondelete="SET NULL", index=False)
    read_at = utc_timestamp()
