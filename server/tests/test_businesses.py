import pytest
from fastapi import HTTPException

from app.controllers.businesses import change_lead_status
from app.models.business import Business, LeadStatusHistory
from app.models.user import User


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


@pytest.mark.parametrize(
    "old_status,new_status",
    [
        ("discovered", "analysed"),
        ("analysed", "shortlisted"),
        ("shortlisted", "rejected"),
        ("rejected", "shortlisted"),
        ("approved_for_calling", "contacted"),
        ("contacted", "callback_scheduled"),
        ("contacted", "qualified"),
        ("contacted", "not_interested"),
        ("contacted", "do_not_contact"),
        ("callback_scheduled", "contacted"),
        ("qualified", "meeting_booked"),
        ("meeting_booked", "qualified"),
        ("not_interested", "closed"),
    ],
)
def test_allowed_lead_status_transitions(
    db_session, old_status, new_status
):
    user = create_user(db_session)
    business = create_business(db_session, old_status)

    result = change_lead_status(
        db=db_session,
        business=business,
        new_status=new_status,
        user=user,
    )

    assert result.lead_status == new_status

    history = db_session.query(LeadStatusHistory).one()

    assert history.business_id == business.id
    assert history.previous_status == old_status
    assert history.new_status == new_status
    assert history.changed_by == user.id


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