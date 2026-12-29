"""Load demo data for local development.

    python -m app.seed --admin-email you@example.org [--admin-password ...]

Creates, if missing:
- an admin user (password from --admin-password or the SEED_ADMIN_PASSWORD
  environment variable; otherwise a random one is generated and printed once),
- the "default" agent config, version 1,
- the fictional sample businesses from app/data/sample_businesses.json.

Safe to run more than once: existing rows are left untouched. Refuses to run when
APP_ENV=production.
"""

import argparse
import json
import os
import secrets
import sys
from dataclasses import dataclass, field
from pathlib import Path

from sqlalchemy.orm import Session

from app.config import settings
from app.core.security import hash_password
from app.database import SessionLocal
from app.models import AgentConfig, Business, User

SAMPLE_BUSINESSES = Path(__file__).parent / "data" / "sample_businesses.json"
SAMPLE_SOURCE = "sample"

DEFAULT_AGENT_CONFIG = {
    "name": "default",
    "version": 1,
    "persona_name": "Ahmed",
    "organisation_name": "TALK2BIZZ",
    "offering_summary": "Business automation services: we automate repetitive work such as bookings, orders and customer replies.",
    "disclosure_text": (
        "Assalam o alaikum, main TALK2BIZZ ki taraf se ek AI assistant bol raha hoon. "
        "Yeh call record ho sakti hai."
    ),
    "min_price_pkr": 20000,
    "max_price_pkr": 60000,
    "max_discount_pct": 10,
    "script_goals": "Introduce the service, understand the business's needs, offer a callback or meeting.",
}


class SeedRefused(RuntimeError):
    pass


@dataclass
class SeedResult:
    admin_created: bool = False
    generated_password: str | None = None
    agent_config_created: bool = False
    businesses_created: int = 0
    businesses_existing: int = 0
    notes: list[str] = field(default_factory=list)


def load_sample_businesses() -> list[dict]:
    return json.loads(SAMPLE_BUSINESSES.read_text(encoding="utf-8"))["businesses"]


def seed(db: Session, admin_email: str, admin_password: str | None = None) -> SeedResult:
    if settings.app_env == "production":
        raise SeedRefused("Refusing to seed demo data when APP_ENV=production.")

    result = SeedResult()
    email = admin_email.strip().lower()

    admin = db.query(User).filter(User.email == email).first()
    if admin is None:
        if not admin_password:
            admin_password = secrets.token_urlsafe(12)
            result.generated_password = admin_password
        admin = User(first_name="Demo", last_name="Admin", email=email,
                     password_hash=hash_password(admin_password), role="admin")
        db.add(admin)
        db.flush()
        result.admin_created = True
    elif admin.role != "admin":
        result.notes.append(f"{email} exists but is not an admin; its role was not changed.")

    config = db.query(AgentConfig).filter(
        AgentConfig.name == DEFAULT_AGENT_CONFIG["name"],
        AgentConfig.version == DEFAULT_AGENT_CONFIG["version"],
    ).first()
    if config is None:
        db.add(AgentConfig(**DEFAULT_AGENT_CONFIG, created_by=admin.id))
        result.agent_config_created = True

    existing = {
        external_id for (external_id,) in
        db.query(Business.external_id).filter(Business.source == SAMPLE_SOURCE)
    }
    for item in load_sample_businesses():
        if item["external_id"] in existing:
            result.businesses_existing += 1
            continue
        db.add(Business(source=SAMPLE_SOURCE, country="PK", **item))
        result.businesses_created += 1

    db.commit()
    return result


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--admin-email", required=True, help="Email for the demo admin account")
    parser.add_argument("--admin-password", help="Password for a new admin (else SEED_ADMIN_PASSWORD or generated)")
    args = parser.parse_args(argv)

    with SessionLocal() as db:
        try:
            result = seed(db, args.admin_email, args.admin_password or os.environ.get("SEED_ADMIN_PASSWORD"))
        except SeedRefused as error:
            print(f"seed: {error}", file=sys.stderr)
            return 2

    print(f"Admin {args.admin_email.lower()}: {'created' if result.admin_created else 'already existed'}")
    if result.generated_password:
        print(f"  Generated password (shown only once; keep it somewhere safe): {result.generated_password}")
    print(f"Agent config 'default' v1: {'created' if result.agent_config_created else 'already existed'}")
    print(f"Sample businesses: {result.businesses_created} created, {result.businesses_existing} already existed")
    for note in result.notes:
        print(f"Note: {note}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
