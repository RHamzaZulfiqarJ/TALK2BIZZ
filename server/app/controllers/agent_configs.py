"""M3 Agent configs. Rows are never edited: a change is a new version (rule R5)."""

import uuid

from fastapi import HTTPException
from sqlalchemy import and_, func
from sqlalchemy.orm import Query, Session

from app.models.agent_config import AgentConfig
from app.models.user import User
from app.schemas.agent_config import AgentConfigCreate


def list_configs_query(db: Session, *, all_versions: bool = False, name: str | None = None) -> Query:
    """Configs ordered by name, newest version first.

    By default only the latest version of each name is listed; `all_versions`
    includes the history. `name` narrows the list to one config.
    """
    query = db.query(AgentConfig)

    if not all_versions:
        latest = (
            db.query(AgentConfig.name.label("name"), func.max(AgentConfig.version).label("version"))
            .group_by(AgentConfig.name)
            .subquery()
        )
        query = query.join(
            latest,
            and_(AgentConfig.name == latest.c.name, AgentConfig.version == latest.c.version),
        )

    if name is not None:
        query = query.filter(AgentConfig.name == name)

    return query.order_by(AgentConfig.name, AgentConfig.version.desc())


def get_config(db: Session, config_id: uuid.UUID) -> AgentConfig:
    config = db.get(AgentConfig, config_id)
    if config is None:
        raise HTTPException(status_code=404, detail="Agent config not found.")
    return config


def name_taken(db: Session, name: str) -> bool:
    """Names are compared without regard to case, so "Default" and "default" cannot both exist."""
    return db.query(AgentConfig.id).filter(func.lower(AgentConfig.name) == name.lower()).first() is not None


def create_config(db: Session, admin: User, data: AgentConfigCreate) -> AgentConfig:
    """Create version 1 of a new config (M3.2). Later versions come from M3.3."""
    if name_taken(db, data.name):
        raise HTTPException(
            status_code=409,
            detail=f'A config named "{data.name}" already exists. Create a new version of it instead.',
        )

    config = AgentConfig(**data.model_dump(), version=1, created_by=admin.id)
    db.add(config)
    db.commit()
    db.refresh(config)
    return config
