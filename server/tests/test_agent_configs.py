"""M3 Agent configs (docs/modules.md, M3.1-M3.2)."""

import uuid
from datetime import timedelta

import pytest

from app.models.agent_config import AgentConfig
from tests.helpers import T0, add_user, sign_in


def add_config(db, creator, name="default", version=1, **overrides):
    values = {
        "persona_name": "Ahmed",
        "organisation_name": "TALK2BIZZ",
        "offering_summary": "Demo offering.",
        "disclosure_text": "Main ek AI assistant bol raha hoon.",
        "min_price_pkr": 20000,
        "max_price_pkr": 60000,
        "max_discount_pct": 10,
        "script_goals": "Book a meeting.",
        "is_active": True,
        "created_at": T0 + timedelta(minutes=version),
    }
    values.update(overrides)
    config = AgentConfig(name=name, version=version, created_by=creator.id, **values)
    db.add(config)
    db.commit()
    return config


def versions(response):
    return [(item["name"], item["version"]) for item in response.json()["items"]]


def signed_in_operator(client, db):
    user = add_user(db, "op@example.com", role="operator")
    sign_in(client, "op@example.com")
    return user


# ---------- M3.1 list and view ----------

def test_reading_configs_requires_sign_in(client, db_session):
    admin = add_user(db_session, "admin@example.com", role="admin")
    config = add_config(db_session, admin)

    assert client.get("/api/agent-configs").status_code == 401
    assert client.get(f"/api/agent-configs/{config.id}").status_code == 401


def test_operators_can_read_configs(client, db_session):
    # Operators pick a config when requesting a call approval (M7), so reading is not admin only.
    operator = signed_in_operator(client, db_session)
    config = add_config(db_session, operator)

    assert client.get("/api/agent-configs").status_code == 200
    assert client.get(f"/api/agent-configs/{config.id}").status_code == 200


def test_list_shows_only_the_latest_version_of_each_name(client, db_session):
    user = signed_in_operator(client, db_session)
    for version in (1, 2, 3):
        add_config(db_session, user, "default", version)
    add_config(db_session, user, "premium", 1)

    response = client.get("/api/agent-configs")

    assert response.status_code == 200
    assert versions(response) == [("default", 3), ("premium", 1)]
    assert response.json()["total"] == 2


def test_all_versions_lists_the_history_newest_first(client, db_session):
    user = signed_in_operator(client, db_session)
    for version in (1, 3, 2):  # inserted out of order on purpose
        add_config(db_session, user, "default", version)
    add_config(db_session, user, "premium", 1)

    response = client.get("/api/agent-configs", params={"all_versions": "true"})

    assert versions(response) == [("default", 3), ("default", 2), ("default", 1), ("premium", 1)]
    assert response.json()["total"] == 4


def test_name_filter(client, db_session):
    user = signed_in_operator(client, db_session)
    for version in (1, 2):
        add_config(db_session, user, "default", version)
    add_config(db_session, user, "premium", 1)

    history = client.get("/api/agent-configs", params={"name": "default", "all_versions": "true"})
    latest = client.get("/api/agent-configs", params={"name": "default"})
    missing = client.get("/api/agent-configs", params={"name": "nothing"})

    assert versions(history) == [("default", 2), ("default", 1)]
    assert versions(latest) == [("default", 2)]
    assert missing.json() == {"items": [], "total": 0, "page": 1, "page_size": 20}


def test_latest_version_is_listed_even_when_inactive(client, db_session):
    user = signed_in_operator(client, db_session)
    add_config(db_session, user, "default", 1, is_active=True)
    add_config(db_session, user, "default", 2, is_active=False)

    items = client.get("/api/agent-configs").json()["items"]

    assert [(item["version"], item["is_active"]) for item in items] == [(2, False)]


def test_list_is_paginated(client, db_session):
    user = signed_in_operator(client, db_session)
    for name in ("alpha", "beta", "gamma"):
        add_config(db_session, user, name, 1)
        add_config(db_session, user, name, 2)

    first = client.get("/api/agent-configs", params={"page_size": 2})
    second = client.get("/api/agent-configs", params={"page_size": 2, "page": 2})

    assert versions(first) == [("alpha", 2), ("beta", 2)]
    assert versions(second) == [("gamma", 2)]
    assert second.json()["total"] == 3


def test_config_fields(client, db_session):
    user = signed_in_operator(client, db_session)
    config = add_config(db_session, user, max_discount_pct=12.5, script_goals=None)

    body = client.get(f"/api/agent-configs/{config.id}").json()

    assert body == {
        "id": str(config.id),
        "name": "default",
        "version": 1,
        "persona_name": "Ahmed",
        "organisation_name": "TALK2BIZZ",
        "offering_summary": "Demo offering.",
        "disclosure_text": "Main ek AI assistant bol raha hoon.",
        "min_price_pkr": 20000,
        "max_price_pkr": 60000,
        "max_discount_pct": 12.5,
        "script_goals": None,
        "is_active": True,
        "created_by": str(user.id),
        "created_at": body["created_at"],
    }


def test_old_versions_stay_readable_by_id(client, db_session):
    # Calls point to the version their approval pinned (rule R5).
    user = signed_in_operator(client, db_session)
    old = add_config(db_session, user, "default", 1)
    add_config(db_session, user, "default", 2)

    response = client.get(f"/api/agent-configs/{old.id}")

    assert response.status_code == 200
    assert response.json()["version"] == 1


def test_unknown_config_is_404(client, db_session):
    signed_in_operator(client, db_session)

    assert client.get(f"/api/agent-configs/{uuid.uuid4()}").status_code == 404
    assert client.get("/api/agent-configs/not-a-uuid").status_code == 422


# ---------- M3.2 create a config ----------

def new_config(**overrides):
    body = {
        "name": "premium",
        "persona_name": "Sara",
        "organisation_name": "TALK2BIZZ",
        "offering_summary": "Websites for local shops.",
        "disclosure_text": "Main TALK2BIZZ ki taraf se AI assistant bol rahi hoon.",
        "min_price_pkr": 30000,
        "max_price_pkr": 90000,
        "max_discount_pct": 12.5,
        "script_goals": "Book a meeting.",
    }
    body.update(overrides)
    return body


def signed_in_admin(client, db):
    user = add_user(db, "admin@example.com", role="admin")
    sign_in(client, "admin@example.com")
    return user


def field_error(response, field):
    """The message FastAPI gives for one body field, or None."""
    for issue in response.json()["detail"]:
        if issue["loc"][-1] == field:
            return issue["msg"]
    return None


def test_creating_a_config_requires_sign_in(client):
    assert client.post("/api/agent-configs", json=new_config()).status_code == 401


def test_operators_cannot_create_configs(client, db_session):
    signed_in_operator(client, db_session)

    assert client.post("/api/agent-configs", json=new_config()).status_code == 403


def test_admin_creates_version_1(client, db_session):
    admin = signed_in_admin(client, db_session)

    response = client.post("/api/agent-configs", json=new_config())

    assert response.status_code == 201
    body = response.json()
    assert body["version"] == 1
    assert body["created_by"] == str(admin.id)
    assert body["is_active"] is True
    assert body["max_discount_pct"] == 12.5
    assert client.get(f"/api/agent-configs/{body['id']}").json() == body
    assert [(item["name"], item["version"]) for item in client.get("/api/agent-configs").json()["items"]] == [("premium", 1)]


def test_defaults_and_trimming(client, db_session):
    signed_in_admin(client, db_session)
    body = new_config(name="  basic  ", script_goals="   ")
    del body["max_discount_pct"]

    created = client.post("/api/agent-configs", json=body).json()

    assert created["name"] == "basic"
    assert created["script_goals"] is None
    assert created["max_discount_pct"] == 0


def test_name_must_be_new_ignoring_case(client, db_session):
    admin = signed_in_admin(client, db_session)
    add_config(db_session, admin, "Premium", 1)

    response = client.post("/api/agent-configs", json=new_config(name="premium"))

    assert response.status_code == 409
    assert "new version" in response.json()["detail"]


def test_maximum_price_below_minimum_is_rejected_on_that_field(client, db_session):
    signed_in_admin(client, db_session)

    response = client.post("/api/agent-configs", json=new_config(min_price_pkr=50000, max_price_pkr=40000))

    assert response.status_code == 422
    assert field_error(response, "max_price_pkr") == "The maximum price must be at least the minimum price."


def test_equal_prices_are_allowed(client, db_session):
    signed_in_admin(client, db_session)

    assert client.post("/api/agent-configs", json=new_config(min_price_pkr=50000, max_price_pkr=50000)).status_code == 201


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("min_price_pkr", -1),
        ("max_price_pkr", -5),
        ("max_discount_pct", -0.5),
        ("max_discount_pct", 100.01),
        ("max_discount_pct", 12.345),
        ("disclosure_text", "   "),
        ("offering_summary", ""),
        ("persona_name", ""),
        ("name", "x" * 101),
    ],
)
def test_invalid_values_are_rejected_on_their_field(client, db_session, field, value):
    signed_in_admin(client, db_session)

    response = client.post("/api/agent-configs", json=new_config(**{field: value}))

    assert response.status_code == 422
    assert field_error(response, field)


@pytest.mark.parametrize("discount", [0, 100, 33.33])
def test_discount_limits_are_inclusive(client, db_session, discount):
    signed_in_admin(client, db_session)

    response = client.post("/api/agent-configs", json=new_config(max_discount_pct=discount))

    assert response.status_code == 201
    assert response.json()["max_discount_pct"] == discount


@pytest.mark.parametrize("field", ["version", "created_by", "id"])
def test_server_controlled_fields_cannot_be_sent(client, db_session, field):
    signed_in_admin(client, db_session)

    response = client.post("/api/agent-configs", json=new_config(**{field: 7}))

    assert response.status_code == 422
