import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.controllers.agent_configs import create_config, create_version, get_config, list_configs_query, set_active
from app.core.dependencies import get_current_user, require_admin
from app.core.pagination import Page, PageParams, paginate
from app.database import get_db
from app.models.user import User
from app.schemas.agent_config import (
    AgentConfigActivation,
    AgentConfigCreate,
    AgentConfigNewVersion,
    AgentConfigResponse,
)

# Reading configs is open to every signed-in user: operators choose one when
# requesting a call approval (M7). Creating and versioning are admin only (M3.2, M3.3).
router = APIRouter(dependencies=[Depends(get_current_user)])


@router.get("", response_model=Page[AgentConfigResponse])
def list_agent_configs(
    params: PageParams = Depends(),
    all_versions: bool = Query(False, description="Include every version, not only the latest of each name"),
    name: str | None = Query(None, max_length=100, description="Only the config with this name"),
    db: Session = Depends(get_db),
):
    """List agent configs (M3.1): the latest version of each, by name; or the full history."""
    return paginate(list_configs_query(db, all_versions=all_versions, name=name), params)


@router.get(
    "/{config_id}",
    response_model=AgentConfigResponse,
    responses={404: {"description": "No such config version"}},
)
def read_agent_config(config_id: uuid.UUID, db: Session = Depends(get_db)):
    """One config version (M3.1)."""
    return get_config(db, config_id)


@router.post(
    "",
    status_code=201,
    response_model=AgentConfigResponse,
    responses={
        403: {"description": "Not an admin"},
        409: {"description": "A config with this name already exists"},
    },
)
def create_agent_config(
    data: AgentConfigCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Create a new config as version 1 (M3.2, admin only)."""
    return create_config(db, admin, data)


@router.post(
    "/{config_id}/versions",
    status_code=201,
    response_model=AgentConfigResponse,
    responses={
        403: {"description": "Not an admin"},
        404: {"description": "No such config version"},
        409: {"description": "Same as the latest version, or another version was saved at the same moment"},
    },
)
def create_agent_config_version(
    config_id: uuid.UUID,
    changes: AgentConfigNewVersion,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Copy a config version with the submitted changes as the next version (M3.3, admin only)."""
    return create_version(db, admin, config_id, changes)


@router.patch(
    "/{config_id}",
    response_model=AgentConfigResponse,
    dependencies=[Depends(require_admin)],
    responses={403: {"description": "Not an admin"}, 404: {"description": "No such config version"}},
)
def change_agent_config_activation(
    config_id: uuid.UUID,
    changes: AgentConfigActivation,
    db: Session = Depends(get_db),
):
    """Activate or deactivate one version (M3.3, admin only). Any other change is a new version."""
    return set_active(db, config_id, changes.is_active)
