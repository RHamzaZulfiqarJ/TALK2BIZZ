"""M3 Agent configs (docs/modules.md, M3.1)."""

import uuid
from datetime import timedelta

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
