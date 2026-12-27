from sqlalchemy import Boolean, CheckConstraint, Column, Integer, Numeric, String, Text, UniqueConstraint

from app.database import Base
from app.models.mixins import CreatedAtMixin, fk, uuid_pk


class AgentConfig(CreatedAtMixin, Base):
    """Operator settings for calls (FR-O1). A change is a new version; only is_active is updated (R5)."""

    __tablename__ = "agent_configs"
    __table_args__ = (
        UniqueConstraint("name", "version"),
        CheckConstraint("version >= 1", name="version_positive"),
        CheckConstraint("min_price_pkr >= 0", name="min_price_not_negative"),
        CheckConstraint("min_price_pkr <= max_price_pkr", name="price_range_ordered"),
        CheckConstraint("max_discount_pct BETWEEN 0 AND 100", name="max_discount_pct_range"),
    )

    id = uuid_pk()
    name = Column(String(100), nullable=False)
    version = Column(Integer, nullable=False)
    persona_name = Column(String(100), nullable=False)
    organisation_name = Column(String(200), nullable=False)
    offering_summary = Column(Text, nullable=False)
    # AI notice spoken before any pitch (FR-C1, rule R3).
    disclosure_text = Column(Text, nullable=False)
    min_price_pkr = Column(Integer, nullable=False)
    max_price_pkr = Column(Integer, nullable=False)
    max_discount_pct = Column(Numeric(5, 2), nullable=False, default=0, server_default="0")
    script_goals = Column(Text)
    is_active = Column(Boolean, nullable=False, default=True, server_default="true")
    created_by = fk("users.id", index=False)
