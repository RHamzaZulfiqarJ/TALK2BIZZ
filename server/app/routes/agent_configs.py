import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.controllers.agent_configs import get_config, list_configs_query
from app.core.dependencies import get_current_user
from app.core.pagination import Page, PageParams, paginate
from app.database import get_db
from app.schemas.agent_config import AgentConfigResponse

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
