"""M3 Agent configs. A change is a new version; only `is_active` changes on an existing row (rule R5)."""

import uuid

from fastapi import HTTPException
from fastapi.exceptions import RequestValidationError
from pydantic import ValidationError
from sqlalchemy import and_, func
from sqlalchemy.orm import Query, Session

from app.models.agent_config import AgentConfig
from app.models.user import User
from app.schemas.agent_config import AgentConfigCreate, AgentConfigNewVersion

# What makes two versions different. `is_active` is a switch, not content.
VERSIONED_FIELDS = tuple(AgentConfigCreate.model_fields.keys() - {"name", "is_active"})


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


def create_version(db: Session, admin: User, config_id: uuid.UUID, changes: AgentConfigNewVersion) -> AgentConfig:
    """Save `changes` on top of an existing version as the next version (M3.3, rule R5).

    The base can be any version, so an old one can be brought back. Existing
    versions are left as they are, including whether they are active.
    """
    base = get_config(db, config_id)
    latest = (
        db.query(AgentConfig)
        .filter(AgentConfig.name == base.name)
        .order_by(AgentConfig.version.desc())
        .first()
    )

    values = {field: getattr(base, field) for field in VERSIONED_FIELDS}
    values.update(changes.model_dump(exclude_unset=True, exclude={"is_active"}))
    try:
        # Each change may be fine alone but not with the copied values (e.g. the price range).
        data = AgentConfigCreate(name=base.name, is_active=changes.is_active, **values)
    except ValidationError as error:
        issues = error.errors(include_url=False)
        raise RequestValidationError([{**issue, "loc": ("body", *issue["loc"])} for issue in issues])

    if all(getattr(data, field) == getattr(latest, field) for field in VERSIONED_FIELDS):
        raise HTTPException(
            status_code=409,
            detail=f"Nothing changed: this is the same as version {latest.version}, the latest one.",
        )

    # Two admins saving at once: the unique (name, version) rule refuses the second (409).
    config = AgentConfig(**data.model_dump(), version=latest.version + 1, created_by=admin.id)
    db.add(config)
    db.commit()
    db.refresh(config)
    return config


def set_active(db: Session, config_id: uuid.UUID, is_active: bool) -> AgentConfig:
    """Switch one version on or off (M3.3). Nothing else on a version can change (rule R5)."""
    config = get_config(db, config_id)
    config.is_active = is_active
    db.commit()
    db.refresh(config)
    return config
