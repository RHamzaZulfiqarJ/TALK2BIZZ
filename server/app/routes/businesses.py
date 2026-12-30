import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.controllers.businesses import get_business, list_businesses_query, list_contacts, list_status_history
from app.core.dependencies import get_current_user
from app.core.pagination import Page, PageParams, paginate
from app.database import get_db
from app.schemas.business import BusinessDetailResponse, BusinessResponse, LeadStatus
from app.schemas.business import BusinessCreate, BusinessUpdate
from app.controllers.businesses import (
    create_business,
    get_business,
    list_businesses_query,
    list_contacts,
    list_status_history,
    update_business,
)
# Operators and admins both work with leads.
router = APIRouter(dependencies=[Depends(get_current_user)])


@router.get("", response_model=Page[BusinessResponse])
def list_businesses(
    params: PageParams = Depends(),
    lead_status: LeadStatus | None = Query(None, description="Only leads with this status"),
    city: str | None = Query(None, max_length=100, description="Only this city, ignoring case"),
    search: str | None = Query(None, max_length=255, description="Part of the business name, ignoring case"),
    db: Session = Depends(get_db),
):
    """List businesses, newest first (M4.2)."""
    return paginate(list_businesses_query(db, lead_status=lead_status, city=city, search=search), params)


@router.get(
    "/{business_id}",
    response_model=BusinessDetailResponse,
    responses={404: {"description": "No such business"}},
)
def read_business(business_id: uuid.UUID, db: Session = Depends(get_db)):
    """One business with its contacts and status history (M4.2)."""
    business = get_business(db, business_id)
    return BusinessDetailResponse(
        **BusinessResponse.model_validate(business).model_dump(),
        contacts=list_contacts(db, business_id),
        status_history=list_status_history(db, business_id),
    )

@router.post("", response_model=BusinessResponse, status_code=201)
def create_business_route(
    payload: BusinessCreate,
    db: Session = Depends(get_db),
):
    business = create_business(db, payload.model_dump())
    db.commit()
    db.refresh(business)
    return business

@router.patch("/{business_id}", response_model=BusinessResponse)
def update_business_route(
    business_id: uuid.UUID,
    payload: BusinessUpdate,
    db: Session = Depends(get_db),
):
    business = update_business(
        db,
        business_id,
        payload.model_dump(exclude_unset=True),
    )
    db.commit()
    db.refresh(business)
    return business