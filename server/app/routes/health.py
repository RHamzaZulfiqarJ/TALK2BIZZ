import logging

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db

router = APIRouter()
logger = logging.getLogger("talk2bizz")


class HealthResponse(BaseModel):
    status: str
    database: str
    environment: str


@router.get("", response_model=HealthResponse, responses={503: {"model": HealthResponse}})
def health(db: Session = Depends(get_db)):
    """Is the API up, and can it reach the database? No sign-in needed."""
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        logger.warning("Health check: database unreachable", exc_info=True)
        return JSONResponse(
            status_code=503,
            content={"status": "degraded", "database": "unreachable", "environment": settings.app_env},
        )
    return {"status": "ok", "database": "ok", "environment": settings.app_env}
