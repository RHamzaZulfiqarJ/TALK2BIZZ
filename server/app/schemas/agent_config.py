import uuid
from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, ValidationInfo, field_validator
from pydantic_core import PydanticCustomError

# Text fields are trimmed; a field of only spaces counts as empty.
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
OrganisationName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
LongText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]
OptionalText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=4000)]
# The upper limit is the largest value a PostgreSQL INTEGER column holds.
Price = Annotated[int, Field(ge=0, le=2_147_483_647)]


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


class AgentConfigCreate(BaseModel):
    """Body for POST /api/agent-configs (M3.2). The server sets `version` (1) and `created_by`.

    The checks mirror the database rules on agent_configs so the client gets a
    message on the right field instead of a 409 from the database.
    """

    name: Name
    persona_name: Name
    organisation_name: OrganisationName
    offering_summary: LongText
    # The AI notice spoken before any pitch (FR-C1, rule R3).
    disclosure_text: LongText
    min_price_pkr: Price
    max_price_pkr: Price
    max_discount_pct: Decimal = Field(default=Decimal(0), ge=0, le=100, max_digits=5, decimal_places=2)
    script_goals: OptionalText | None = None
    is_active: bool = True

    model_config = ConfigDict(extra="forbid")

    @field_validator("max_price_pkr")
    @classmethod
    def max_not_below_min(cls, value: int, info: ValidationInfo) -> int:
        minimum = info.data.get("min_price_pkr")
        if minimum is not None and value < minimum:
            raise PydanticCustomError("price_range", "The maximum price must be at least the minimum price.")
        return value

    @field_validator("script_goals")
    @classmethod
    def blank_goals_are_none(cls, value: str | None) -> str | None:
        return value or None


class AgentConfigNewVersion(BaseModel):
    """Body for POST /api/agent-configs/{id}/versions (M3.3): only the fields to change.

    Fields left out are copied from the config in the URL. The None defaults only
    mean "not sent": sending null is rejected, except for `script_goals`, where it
    clears the goals. `name` cannot change, because it links the versions together.
    The combined result is checked again with AgentConfigCreate.
    """

    persona_name: Name = None
    organisation_name: OrganisationName = None
    offering_summary: LongText = None
    disclosure_text: LongText = None
    min_price_pkr: Price = None
    max_price_pkr: Price = None
    max_discount_pct: Decimal = Field(default=None, ge=0, le=100, max_digits=5, decimal_places=2)
    script_goals: OptionalText | None = None
    is_active: bool = True

    model_config = ConfigDict(extra="forbid")


class AgentConfigActivation(BaseModel):
    """Body for PATCH /api/agent-configs/{id} (M3.3): the only change allowed on an existing version."""

    is_active: bool

    model_config = ConfigDict(extra="forbid")
