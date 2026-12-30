"""M4 Leads & contacts (docs/modules.md): the lead status service and reading businesses."""

import uuid
from datetime import timedelta
from typing import get_args

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Query

from app.controllers.businesses import LEAD_STATUS_TRANSITIONS, change_lead_status
from app.models.business import Business, Contact, LeadStatusHistory
from app.models.user import User
from app.models.values import LEAD_STATUSES
from app.schemas.business import LeadStatus
from tests.helpers import T0, add_user, sign_in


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


# ---------- M4.2 list and view businesses ----------

def add_business(db, name, *, minutes=0, **fields):
    business = Business(name=name, created_at=T0 + timedelta(minutes=minutes), **fields)
    db.add(business)
    db.commit()
    return business


@pytest.fixture()
def operator(client, db_session):
    user = add_user(db_session, "op@example.com")
    sign_in(client, "op@example.com")
    return user


def names(response):
    assert response.status_code == 200, response.text
    return [item["name"] for item in response.json()["items"]]


def test_lead_status_type_matches_the_database():
    assert get_args(LeadStatus) == LEAD_STATUSES


@pytest.mark.parametrize("path", ["/api/businesses", f"/api/businesses/{uuid.uuid4()}"])
def test_nfr8_reading_businesses_requires_sign_in(client, path):
    assert client.get(path).status_code == 401


def test_list_is_newest_first_and_paged(client, db_session, operator):
    for minute, name in enumerate(["Oldest", "Middle", "Newest"]):
        add_business(db_session, name, minutes=minute)

    first = client.get("/api/businesses", params={"page_size": 2})

    assert names(first) == ["Newest", "Middle"]
    assert first.json()["total"] == 3
    assert names(client.get("/api/businesses", params={"page_size": 2, "page": 2})) == ["Oldest"]


def test_pages_do_not_overlap_when_added_together(client, db_session, operator):
    for number in range(9):
        add_business(db_session, f"B{number}")

    seen = [name for page in (1, 2, 3) for name in names(client.get("/api/businesses", params={"page": page, "page_size": 3}))]

    ids = [b.name for b in db_session.query(Business).order_by(Business.id)]
    assert seen == ids


def test_list_filters_combine(client, db_session, operator):
    add_business(db_session, "Zaiqa Grill", city="Lahore", lead_status="shortlisted")
    add_business(db_session, "Grill Point", city="Karachi", lead_status="shortlisted", minutes=1)
    add_business(db_session, "Noor Salon", city="Lahore", minutes=2)

    def get(**params):
        return names(client.get("/api/businesses", params=params))

    assert get(lead_status="shortlisted") == ["Grill Point", "Zaiqa Grill"]
    assert get(city=" lahore ") == ["Noor Salon", "Zaiqa Grill"]
    assert get(search=" GRILL ") == ["Grill Point", "Zaiqa Grill"]
    assert get(search="grill", city="Lahore", lead_status="shortlisted") == ["Zaiqa Grill"]
    assert get(city="Lah") == []
    assert len(get(search="  ", city="")) == 3


def test_search_treats_wildcards_as_text(client, db_session, operator):
    add_business(db_session, "100% Fresh")
    add_business(db_session, "Plain")

    assert names(client.get("/api/businesses", params={"search": "%"})) == ["100% Fresh"]
    assert names(client.get("/api/businesses", params={"search": "_"})) == []


def test_unknown_status_filter_is_rejected(client, operator):
    assert client.get("/api/businesses", params={"lead_status": "hot"}).status_code == 422


def test_view_business_with_contacts_and_history(client, db_session, operator):
    business = add_business(db_session, "Zaiqa Grill", city="Lahore")
    other = add_business(db_session, "Other")
    db_session.add_all([
        Contact(business_id=business.id, name="Second", created_at=T0 + timedelta(minutes=2)),
        Contact(business_id=business.id, name="First", phone="+923001234567", role="owner", created_at=T0),
        Contact(business_id=other.id, name="Elsewhere"),
    ])
    change_lead_status(db_session, business, "analysed", None)
    change_lead_status(db_session, business, "shortlisted", operator, "Busy place")
    change_lead_status(db_session, other, "rejected", operator)
    db_session.commit()

    response = client.get(f"/api/businesses/{business.id}")

    assert response.status_code == 200
    body = response.json()
    assert (body["name"], body["city"], body["country"], body["lead_status"]) == ("Zaiqa Grill", "Lahore", "PK", "shortlisted")
    assert [contact["name"] for contact in body["contacts"]] == ["First", "Second"]
    assert body["contacts"][0]["phone"] == "+923001234567"
    assert body["contacts"][0]["consent_status"] == "unknown"
    history = [(h["previous_status"], h["new_status"], h["reason"], h["changed_by_name"]) for h in body["status_history"]]
    assert history == [
        ("analysed", "shortlisted", "Busy place", "Test User"),
        ("discovered", "analysed", None, None),
    ]


def test_view_unknown_business_returns_404(client, operator):
    assert client.get(f"/api/businesses/{uuid.uuid4()}").status_code == 404
    assert client.get("/api/businesses/not-an-id").status_code == 422
