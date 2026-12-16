"""Importing this package registers every table on Base.metadata (needed by Alembic)."""

from app.models.agent_config import AgentConfig
from app.models.business import (
    Business,
    BusinessAnalysis,
    BusinessSearch,
    Contact,
    LeadStatusHistory,
    SearchResult,
)
from app.models.call import Call, CallApproval, CallEvent, CallExtraction, CallTurn
from app.models.scheduling import FollowUp, Meeting, Notification
from app.models.user import User
from app.models.user_session import UserSession

__all__ = [
    "AgentConfig",
    "Business",
    "BusinessAnalysis",
    "BusinessSearch",
    "Call",
    "CallApproval",
    "CallEvent",
    "CallExtraction",
    "CallTurn",
    "Contact",
    "FollowUp",
    "LeadStatusHistory",
    "Meeting",
    "Notification",
    "SearchResult",
    "User",
    "UserSession",
]
