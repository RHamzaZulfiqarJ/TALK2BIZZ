import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AgentConfigResponse(BaseModel):
    """One version of an agent config (docs/database/data-dictionary.md, agent_configs)."""

    id: uuid.UUID
    name: str
    version: int
    persona_name: str
    organisation_name: str
    offering_summary: str
    disclosure_text: str
    min_price_pkr: int
    max_price_pkr: int
    # Numeric(5, 2) in the database; sent as a JSON number, e.g. 12.5.
    max_discount_pct: float
    script_goals: str | None
    is_active: bool
    created_by: uuid.UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
