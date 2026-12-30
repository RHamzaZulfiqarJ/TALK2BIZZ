"""M4 Leads: the only code that changes a lead's status (rule R6)."""

from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.business import Business, LeadStatusHistory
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
