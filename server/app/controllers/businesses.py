"""M4 Leads: reading businesses, and the only code that changes a lead's status (rule R6)."""

import uuid
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Query, Session

from app.models.business import Business, Contact, LeadStatusHistory
from app.models.user import User
from app.models.values import LEAD_STATUSES


# Must match "Lead status transitions" in docs/database/data-dictionary.md
# (checked in tests/test_docs_sync.py). A do-not-contact request is honoured
# from every status and is permanent (decision D-023).
LEAD_STATUS_TRANSITIONS = {
    "discovered": {"analysed", "rejected", "do_not_contact", "closed"},
    "analysed": {"shortlisted", "rejected", "do_not_contact", "closed"},
    "shortlisted": {"approved_for_calling", "rejected", "do_not_contact", "closed"},
    "rejected": {"shortlisted", "do_not_contact", "closed"},
    "approved_for_calling": {"contacted", "shortlisted", "do_not_contact", "closed"},
    "contacted": {
        "callback_scheduled", "qualified", "not_interested",
        "do_not_contact", "approved_for_calling", "closed",
    },
    "callback_scheduled": {"contacted", "do_not_contact", "closed"},
    "qualified": {"meeting_booked", "not_interested", "do_not_contact", "closed"},
    "meeting_booked": {"qualified", "do_not_contact", "closed"},
    "not_interested": {"do_not_contact", "closed"},
    "do_not_contact": set(),
    "closed": {"shortlisted", "do_not_contact"},
}


def list_businesses_query(
    db: Session, *, lead_status: str | None = None, city: str | None = None, search: str | None = None
) -> Query:
    """Businesses, newest first. `city` ignores case; `search` matches any part of the name."""
    query = db.query(Business)
    if lead_status is not None:
        query = query.filter(Business.lead_status == lead_status)
    if city and city.strip():
        query = query.filter(func.lower(Business.city) == city.strip().lower())
    if search and search.strip():
        # autoescape: "%" and "_" typed by the user are ordinary characters.
        query = query.filter(Business.name.icontains(search.strip(), autoescape=True))
    # Businesses added together share a timestamp; the id keeps pages from overlapping.
    return query.order_by(Business.created_at.desc(), Business.id)


def get_business(db: Session, business_id: uuid.UUID) -> Business:
    business = db.get(Business, business_id)
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found.")
    return business


def list_contacts(db: Session, business_id: uuid.UUID) -> list[Contact]:
    """Contacts of a business, in the order they were added."""
    return (
        db.query(Contact)
        .filter(Contact.business_id == business_id)
        .order_by(Contact.created_at, Contact.id)
        .all()
    )


def list_status_history(db: Session, business_id: uuid.UUID) -> list[dict]:
    """Status changes, newest first, with the name of who made each one (None for the system)."""
    rows = (
        db.query(LeadStatusHistory, User)
        .outerjoin(User, LeadStatusHistory.changed_by == User.id)
        .filter(LeadStatusHistory.business_id == business_id)
        .order_by(LeadStatusHistory.changed_at.desc(), LeadStatusHistory.id)
        .all()
    )
    return [
        {
            "id": entry.id,
            "previous_status": entry.previous_status,
            "new_status": entry.new_status,
            "reason": entry.reason,
            "changed_at": entry.changed_at,
            "changed_by": entry.changed_by,
            "changed_by_name": f"{user.first_name} {user.last_name}" if user else None,
        }
        for entry, user in rows
    ]


def change_lead_status(
    db: Session,
    business: Business,
    new_status: str,
    user: User | None,
    reason: str | None = None,
) -> Business:
    """Move a lead to `new_status` and record it in lead_status_history (M4.1, rule R6).

    `user` is None when the system makes the change. Does NOT commit: the caller
    does, so the change can be one step of a larger one that succeeds or fails
    as a whole (e.g. rule R2: contact, approvals and lead together).
    """
    # Validate the requested status.
    if new_status not in LEAD_STATUSES:
        raise HTTPException(
            status_code=422,
            detail="Invalid lead status."
        )

    # Send the caller's unsaved edits first: the refresh below would discard them.
    db.flush()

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
        # Not the database default: that is the same for every change in one transaction.
        changed_at=datetime.now(timezone.utc),
    )

    # Update status and history together.
    current_business.lead_status = new_status
    db.add(history)
    db.flush()

    return current_business


def create_business(db: Session, data: dict) -> Business:
    """Create a manually entered business."""
    name = data.get("name")

    if not name or not name.strip():
        raise HTTPException(
            status_code=422,
            detail="Business name cannot be empty.",
        )

    business = Business(**data)

    db.add(business)
    db.flush()
    db.refresh(business)

    return business


def update_business(
    db: Session,
    business_id: uuid.UUID,
    data: dict,
) -> Business:
    """Update business details without changing its lead status."""
    business = get_business(db, business_id)

    if not data:
        raise HTTPException(
            status_code=422,
            detail="At least one field is required for an update.",
        )

    if "name" in data:
        name = data["name"]
        if name is None or not name.strip():
            raise HTTPException(
                status_code=422,
                detail="Business name cannot be empty.",
            )

    if "country" in data and data["country"] is None:
        raise HTTPException(
            status_code=422,
            detail="Country cannot be empty.",
        )

    for field, value in data.items():
        setattr(business, field, value)

    db.flush()
    db.refresh(business)

    return business
