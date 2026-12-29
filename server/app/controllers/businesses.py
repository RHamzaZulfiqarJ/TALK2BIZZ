from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.business import Business, LeadStatusHistory
from app.models.user import User
from app.models.values import LEAD_STATUSES


LEAD_STATUS_TRANSITIONS = {
    "discovered": {"analysed", "rejected", "closed"},
    "analysed": {"shortlisted", "rejected", "closed"},
    "shortlisted": {"approved_for_calling", "rejected", "closed"},
    "rejected": {"shortlisted", "closed"},
    "approved_for_calling": {
        "contacted", "shortlisted", "do_not_contact", "closed"
    },
    "contacted": {
        "callback_scheduled", "qualified", "not_interested",
        "do_not_contact", "approved_for_calling", "closed"
    },
    "callback_scheduled": {"contacted", "do_not_contact", "closed"},
    "qualified": {
        "meeting_booked", "not_interested", "do_not_contact", "closed"
    },
    "meeting_booked": {"qualified", "closed"},
    "not_interested": {"closed"},
    "do_not_contact": set(),
    "closed": {"shortlisted"},
}


def change_lead_status(
    db: Session,
    business: Business,
    new_status: str,
    user: User | None,
    reason: str | None = None,
) -> Business:

    # Validate the requested status.
    if new_status not in LEAD_STATUSES:
        raise HTTPException(
            status_code=422,
            detail="Invalid lead status."
        )

    # Lock and refresh the business record before changing it.
    current_business = (
        db.query(Business)
        .filter(Business.id == business.id)
        .with_for_update()
        .populate_existing()
        .first()
    )

    if not current_business:
        raise HTTPException(
            status_code=404,
            detail="Business not found."
        )

    previous_status = current_business.lead_status

    # Check whether the transition is allowed.
    allowed_statuses = LEAD_STATUS_TRANSITIONS.get(
        previous_status, set()
    )

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=409,
            detail={
                "message": "This lead status transition is not allowed.",
                "current_status": previous_status,
                "allowed_next_statuses": sorted(allowed_statuses),
            }
        )

    # Reopening a closed lead requires an admin and a reason.
    if previous_status == "closed" and new_status == "shortlisted":
        if user is None or user.role != "admin":
            raise HTTPException(
                status_code=403,
                detail="Only an admin can reopen a closed lead."
            )

        if not reason or not reason.strip():
            raise HTTPException(
                status_code=422,
                detail="A reason is required to reopen a closed lead."
            )

    history = LeadStatusHistory(
        business_id=current_business.id,
        changed_by=user.id if user else None,
        previous_status=previous_status,
        new_status=new_status,
        reason=reason.strip() if reason and reason.strip() else None,
    )

    # Update status and history together.
    current_business.lead_status = new_status
    db.add(history)

    try:
        db.commit()
        db.refresh(current_business)

    except SQLAlchemyError:
        db.rollback()
        raise

    return current_business