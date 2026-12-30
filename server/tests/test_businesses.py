"""M4 Leads & contacts (docs/modules.md): the lead status service and reading businesses."""


import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Query

from app.controllers.businesses import LEAD_STATUS_TRANSITIONS, change_lead_status
from app.models.business import Business, LeadStatusHistory
from app.models.user import User
from app.models.values import LEAD_STATUSES


def create_user(db, role="admin"):
    user = User(
        first_name="Test",
        last_name="User",
        email=f"{role}@example.com",
        password_hash="test-hash",
        role=role,
    )
    db.add(user)
    db.flush()
    return user


def create_business(db, status):
    business = Business(
        name="Test Business",
        lead_status=status,
    )
    db.add(business)
    db.flush()
    return business


@pytest.mark.parametrize("new_status", LEAD_STATUSES)
@pytest.mark.parametrize("old_status", LEAD_STATUSES)
def test_r6_every_status_pair(db_session, old_status, new_status):
    """Allowed pairs change the status and add one history row; the rest change nothing."""
    user = create_user(db_session)
    business = create_business(db_session, old_status)
    db_session.commit()

    if new_status in LEAD_STATUS_TRANSITIONS[old_status]:
        change_lead_status(db_session, business, new_status, user, "Because")
        db_session.commit()

        assert business.lead_status == new_status
        history = db_session.query(LeadStatusHistory).one()
        assert (history.business_id, history.changed_by) == (business.id, user.id)
        assert (history.previous_status, history.new_status) == (old_status, new_status)
        assert history.reason == "Because"
    else:
        with pytest.raises(HTTPException) as error:
            change_lead_status(db_session, business, new_status, user, "Because")

        assert error.value.status_code == 409
        assert error.value.detail["allowed_next_statuses"] == sorted(LEAD_STATUS_TRANSITIONS[old_status])
        assert business.lead_status == old_status
        assert db_session.query(LeadStatusHistory).count() == 0


def test_d023_do_not_contact_is_allowed_from_every_status():
    assert all("do_not_contact" in allowed for status, allowed in LEAD_STATUS_TRANSITIONS.items() if status != "do_not_contact")


def test_status_change_is_undone_with_the_callers_transaction(db_session):
    user = create_user(db_session)
    business = create_business(db_session, "contacted")
    db_session.commit()

    change_lead_status(db_session, business, "do_not_contact", user)
    db_session.rollback()  # a later step of the caller failed

    assert business.lead_status == "contacted"
    assert db_session.query(LeadStatusHistory).count() == 0


def test_status_change_keeps_the_callers_unsaved_edits(db_session):
    user = create_user(db_session)
    business = create_business(db_session, "discovered")
    db_session.commit()

    business.city = "Lahore"
    change_lead_status(db_session, business, "analysed", user)
    db_session.commit()

    db_session.expire_all()
    assert (business.city, business.lead_status) == ("Lahore", "analysed")


def test_status_change_locks_the_business(db_session, monkeypatch):
    """Two people changing one lead at once must queue (SQLite ignores the lock, so check it is asked for)."""
    calls = []
    original = Query.with_for_update
    monkeypatch.setattr(Query, "with_for_update", lambda self, **kw: calls.append(1) or original(self, **kw))

    change_lead_status(db_session, create_business(db_session, "discovered"), "analysed", None)

    assert calls


def test_invalid_lead_status_is_rejected(db_session):
    user = create_user(db_session)
    business = create_business(db_session, "discovered")

    with pytest.raises(HTTPException) as error:
        change_lead_status(
            db_session, business, "invalid_status", user
        )

    assert error.value.status_code == 422


def test_disallowed_transition_is_rejected(db_session):
    user = create_user(db_session)
    business = create_business(db_session, "discovered")

    with pytest.raises(HTTPException) as error:
        change_lead_status(
            db_session, business, "contacted", user
        )

    assert error.value.status_code == 409
    assert business.lead_status == "discovered"
    assert db_session.query(LeadStatusHistory).count() == 0


def test_do_not_contact_is_terminal(db_session):
    assert LEAD_STATUS_TRANSITIONS["do_not_contact"] == set()
    user = create_user(db_session)
    business = create_business(db_session, "do_not_contact")

    with pytest.raises(HTTPException) as error:
        change_lead_status(
            db_session, business, "contacted", user
        )

    assert error.value.status_code == 409


def test_closed_lead_requires_admin_to_reopen(db_session):
    operator = create_user(db_session, role="operator")
    business = create_business(db_session, "closed")

    with pytest.raises(HTTPException) as error:
        change_lead_status(
            db_session,
            business,
            "shortlisted",
            operator,
            reason="Reconsidering this lead",
        )

    assert error.value.status_code == 403


def test_closed_lead_requires_reopening_reason(db_session):
    admin = create_user(db_session)
    business = create_business(db_session, "closed")

    with pytest.raises(HTTPException) as error:
        change_lead_status(
            db_session,
            business,
            "shortlisted",
            admin,
        )

    assert error.value.status_code == 422


def test_admin_can_reopen_closed_lead_with_reason(db_session):
    admin = create_user(db_session)
    business = create_business(db_session, "closed")

    result = change_lead_status(
        db=db_session,
        business=business,
        new_status="shortlisted",
        user=admin,
        reason="Business showed renewed interest.",
    )

    assert result.lead_status == "shortlisted"

    history = db_session.query(LeadStatusHistory).one()

    assert history.previous_status == "closed"
    assert history.new_status == "shortlisted"
    assert history.reason == "Business showed renewed interest."
