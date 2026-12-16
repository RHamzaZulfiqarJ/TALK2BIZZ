"""Standard list format for every list endpoint (docs/conventions.md).

    GET /api/things?page=2&page_size=20
    -> {"items": [...], "total": 57, "page": 2, "page_size": 20}

Usage in a route:

    @router.get("", response_model=Page[ThingResponse])
    def list_things(params: PageParams = Depends(), db: Session = Depends(get_db)):
        return paginate(db.query(Thing).order_by(Thing.created_at.desc()), params)
"""

from dataclasses import dataclass
from typing import Generic, TypeVar

from fastapi import Query
from pydantic import BaseModel
from sqlalchemy.orm import Query as OrmQuery

T = TypeVar("T")

MAX_PAGE_SIZE = 100


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int


@dataclass
class PageParams:
    page: int = Query(1, ge=1, description="Page number, starting at 1")
    page_size: int = Query(20, ge=1, le=MAX_PAGE_SIZE, description="Rows per page")


def paginate(query: OrmQuery, params: PageParams) -> dict:
    """Run `query` for one page. Order the query first, or pages can overlap."""
    total = query.order_by(None).count()
    items = query.offset((params.page - 1) * params.page_size).limit(params.page_size).all()
    return {"items": items, "total": total, "page": params.page, "page_size": params.page_size}
