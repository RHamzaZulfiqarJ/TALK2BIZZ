"""Database constraints for the ERD v2 tables (docs/database/data-dictionary.md).

Runs on SQLite with foreign keys on. PostgreSQL-only rules (phone format, meeting
overlap) are covered by the migration, not here.
"""

from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy.exc import IntegrityError

from app.models import (
    AgentConfig,
    Business,
    BusinessAnalysis,
    BusinessSearch,
    Call,
    CallApproval,
    CallEvent,
    CallExtraction,
    CallTurn,
    Contact,
    FollowUp,
    LeadStatusHistory,
    Meeting,
    Notification,
    SearchResult,
    User,
)

NOW = datetime.now(timezone.utc)


# ---------- helpers ----------

def save(db, *rows):
    db.add_all(rows)
    db.flush()
    return rows[0] if len(rows) == 1 else rows


def assert_rejected(db, row):
    db.add(row)
    with pytest.raises(IntegrityError):
        db.flush()
    db.rollback()


def make_user(db, email="admin@example.com"):
    return save(db, User(first_name="Ali", last_name="Khan", email=email, password_hash="x"))


def make_contact(db, **overrides):
    business = save(db, Business(name="Karachi Bakers", city="Karachi"))
    values = dict(business_id=business.id, role="owner", phone="+923001234567")
    return save(db, Contact(**{**values, **overrides}))


def make_config(db, user, **overrides):
    values = dict(
        name="default", version=1, persona_name="Ahmed", organisation_name="TALK2BIZZ",
        offering_summary="Websites for small businesses",
        disclosure_text="Main ek AI assistant hoon.", min_price_pkr=20000,
        max_price_pkr=60000, max_discount_pct=10, created_by=user.id,
    )
    return save(db, AgentConfig(**{**values, **overrides}))


def make_approved(db, user, contact, **overrides):
    config = make_config(db, user)
    values = dict(
        contact_id=contact.id, agent_config_id=config.id, decided_by=user.id,
        status="approved", decided_at=NOW, valid_until=NOW + timedelta(days=7), max_attempts=2,
    )
    return save(db, CallApproval(**{**values, **overrides}))


def make_call(db, **overrides):
    user = make_user(db)
    contact = make_contact(db)
    approval = make_approved(db, user, contact)
    values = dict(approval_id=approval.id, contact_id=contact.id, attempt_number=1,
                  system_variant="baseline_a", model_versions={"asr": "whisper-small"})
    return save(db, Call(**{**values, **overrides}))


# ---------- the whole chain saves ----------

def test_full_lead_to_meeting_chain_saves(db_session):
    db = db_session
    user = make_user(db)
    search = save(db, BusinessSearch(created_by=user.id, keyword="bakery", location="Lahore"))
    business = save(db, Business(name="Lahore Bakers", source="places", external_id="abc"))
    save(db, SearchResult(search_id=search.id, business_id=business.id, source="places", result_rank=1))
    save(db, BusinessAnalysis(business_id=business.id, status="completed", opportunity_score=72.5,
                              opportunities=["online orders"]))
    save(db, LeadStatusHistory(business_id=business.id, changed_by=user.id,
                               previous_status="discovered", new_status="analysed"))
    contact = save(db, Contact(business_id=business.id, role="owner", phone="+923001112223",
                               consent_status="consented", consent_recorded_at=NOW))
    approval = make_approved(db, user, contact)
    call = save(db, Call(approval_id=approval.id, contact_id=contact.id, attempt_number=1,
                         system_variant="proposed", model_versions={}, status="completed",
                         started_at=NOW, ended_at=NOW + timedelta(minutes=3), outcome="interested",
                         quoted_price_pkr=30000, discount_pct=5))
    agent_turn = save(db, CallTurn(call_id=call.id, turn_index=0, speaker="agent", state="disclosure",
                                   text="Assalam o alaikum, main ek AI assistant hoon.",
                                   spoken_text="Assalam o alaikum"))
    save(db, CallTurn(call_id=call.id, turn_index=1, speaker="caller", state="disclosure",
                      text="Jee, boliye.", intent="interested", asr_confidence=0.91))
    save(db, CallEvent(call_id=call.id, turn_id=agent_turn.id, event_type="first_audio_played",
                       occurred_at=NOW, offset_ms=850))
    save(db, CallExtraction(call_id=call.id, schema_version="1", model_version="qwen-lora-1",
                            outcome="interested", fields={"budget_pkr": "unknown"}))
    save(db, FollowUp(business_id=business.id, contact_id=contact.id, source_call_id=call.id,
                      assigned_to=user.id, type="callback", due_at=NOW + timedelta(days=1)))
    save(db, Meeting(business_id=business.id, contact_id=contact.id, source_call_id=call.id,
                     organiser_id=user.id, starts_at=NOW + timedelta(days=2),
                     ends_at=NOW + timedelta(days=2, hours=1), status="confirmed"))
    save(db, Notification(user_id=user.id, type="lead_qualified", message="New qualified lead",
                          call_id=call.id, business_id=business.id))
    db.commit()

    assert db.query(Call).one().outcome == "interested"
    assert db.query(CallTurn).count() == 2


# ---------- allowed values (D-007) ----------

@pytest.mark.parametrize("model, field, value", [
    (Business, "lead_status", "hot_lead"),
    (Contact, "consent_status", "maybe"),
    (Contact, "role", "ceo"),
    (Call, "status", "done"),
    (Call, "outcome", "sale"),
    (Call, "system_variant", "baseline_c"),
    (Call, "channel", "whatsapp"),
])
def test_unknown_status_values_are_rejected(db_session, model, field, value):
    db = db_session
    if model is Business:
        row = Business(name="X", **{field: value})
    elif model is Contact:
        business = save(db, Business(name="X"))
        row = Contact(business_id=business.id, **{field: value})
    else:
        call = make_call(db)
        setattr(call, field, value)
        with pytest.raises(IntegrityError):
            db.flush()
        db.rollback()
        return
    assert_rejected(db, row)


def test_unknown_event_type_is_rejected(db_session):
    call = make_call(db_session)
    assert_rejected(db_session, CallEvent(call_id=call.id, event_type="beep", occurred_at=NOW, offset_ms=1))


# ---------- calls and approvals (R1, D-006) ----------

def test_r1_call_needs_an_approval(db_session):
    contact = make_contact(db_session)
    assert_rejected(db_session, Call(contact_id=contact.id, attempt_number=1,
                                     system_variant="baseline_a", model_versions={}))


def test_r1_attempt_numbers_are_unique_per_approval(db_session):
    call = make_call(db_session)
    assert_rejected(db_session, Call(approval_id=call.approval_id, contact_id=call.contact_id,
                                     attempt_number=1, system_variant="baseline_a", model_versions={}))


def test_approved_approval_needs_decision_details(db_session):
    user = make_user(db_session)
    contact = make_contact(db_session)
    config = make_config(db_session, user)
    assert_rejected(db_session, CallApproval(contact_id=contact.id, agent_config_id=config.id,
                                             status="approved"))


def test_rejected_approval_needs_reason(db_session):
    user = make_user(db_session)
    contact = make_contact(db_session)
    config = make_config(db_session, user)
    assert_rejected(db_session, CallApproval(contact_id=contact.id, agent_config_id=config.id,
                                             status="rejected", decided_by=user.id, decided_at=NOW))


def test_fr_o2_human_takeover_needs_user_and_time(db_session):
    call = make_call(db_session)
    call.agent_mode = "human"
    with pytest.raises(IntegrityError):
        db_session.flush()


def test_call_cannot_end_before_it_starts(db_session):
    call = make_call(db_session)
    call.started_at, call.ended_at = NOW, NOW - timedelta(seconds=1)
    with pytest.raises(IntegrityError):
        db_session.flush()


# ---------- compliance ----------

def test_fr_c2_do_not_contact_needs_timestamp(db_session):
    business = save(db_session, Business(name="X"))
    assert_rejected(db_session, Contact(business_id=business.id, do_not_contact=True))


def test_fr_c2_dnc_can_point_to_the_call_where_it_was_requested(db_session):
    call = make_call(db_session)
    contact = db_session.get(Contact, call.contact_id)
    contact.do_not_contact = True
    contact.dnc_requested_at = NOW
    contact.dnc_source_call_id = call.id
    db_session.commit()

    assert db_session.get(Contact, call.contact_id).dnc_source_call_id == call.id


def test_fr_c3_consent_needs_timestamp(db_session):
    business = save(db_session, Business(name="X"))
    assert_rejected(db_session, Contact(business_id=business.id, consent_status="consented"))


def test_fr_c4_recording_needs_consent(db_session):
    call = make_call(db_session)
    call.recording_uri = "private://calls/1.wav"
    with pytest.raises(IntegrityError):
        db_session.flush()


# ---------- agent config (FR-O1, FR-D5) ----------

@pytest.mark.parametrize("overrides", [
    {"min_price_pkr": 70000},          # min above max
    {"min_price_pkr": -1},
    {"max_discount_pct": 101},
    {"version": 0},
])
def test_fr_d5_agent_config_limits_are_valid(db_session, overrides):
    user = make_user(db_session)
    with pytest.raises(IntegrityError):
        make_config(db_session, user, **overrides)


def test_r5_config_versions_are_unique(db_session):
    user = make_user(db_session)
    make_config(db_session, user)
    with pytest.raises(IntegrityError):
        make_config(db_session, user)


# ---------- turns and extractions ----------

def test_fr_b3_spoken_text_only_on_agent_turns(db_session):
    call = make_call(db_session)
    assert_rejected(db_session, CallTurn(call_id=call.id, turn_index=0, speaker="caller",
                                         text="Jee", spoken_text="Jee"))


def test_intent_only_on_caller_turns(db_session):
    call = make_call(db_session)
    assert_rejected(db_session, CallTurn(call_id=call.id, turn_index=0, speaker="agent",
                                         text="Jee", intent="interested"))


def test_turn_indexes_are_unique_per_call(db_session):
    call = make_call(db_session)
    save(db_session, CallTurn(call_id=call.id, turn_index=0, speaker="agent", text="Salam"))
    assert_rejected(db_session, CallTurn(call_id=call.id, turn_index=0, speaker="caller", text="Jee"))


def test_r9_human_confirmation_is_all_or_nothing(db_session):
    call = make_call(db_session)
    assert_rejected(db_session, CallExtraction(call_id=call.id, schema_version="1", model_version="m",
                                               outcome="interested", fields={},
                                               confirmed_fields={"budget_pkr": 30000}))


# ---------- scheduling ----------

def test_meeting_must_end_after_it_starts(db_session):
    user = make_user(db_session)
    contact = make_contact(db_session)
    assert_rejected(db_session, Meeting(business_id=contact.business_id, contact_id=contact.id,
                                        organiser_id=user.id, starts_at=NOW, ends_at=NOW))


def test_done_follow_up_needs_completion_time(db_session):
    user = make_user(db_session)
    contact = make_contact(db_session)
    assert_rejected(db_session, FollowUp(business_id=contact.business_id, assigned_to=user.id,
                                         type="task", due_at=NOW, status="done"))


# ---------- uniqueness and deletes ----------

def test_same_source_place_is_stored_once(db_session):
    save(db_session, Business(name="A", source="places", external_id="p1"))
    assert_rejected(db_session, Business(name="A again", source="places", external_id="p1"))


def test_deleting_a_business_deletes_its_contacts_and_analyses(db_session):
    contact = make_contact(db_session)
    save(db_session, BusinessAnalysis(business_id=contact.business_id))
    db_session.commit()

    db_session.delete(db_session.get(Business, contact.business_id))
    db_session.commit()

    assert db_session.query(Contact).count() == 0
    assert db_session.query(BusinessAnalysis).count() == 0


def test_calls_protect_their_contact_from_deletion(db_session):
    call = make_call(db_session)
    db_session.commit()

    db_session.delete(db_session.get(Contact, call.contact_id))
    with pytest.raises(IntegrityError):
        db_session.commit()


def test_deleting_a_call_keeps_its_follow_up(db_session):
    call = make_call(db_session)
    contact = db_session.get(Contact, call.contact_id)
    user = db_session.query(User).one()
    follow_up = save(db_session, FollowUp(business_id=contact.business_id, source_call_id=call.id,
                                          assigned_to=user.id, type="callback", due_at=NOW))
    db_session.commit()

    db_session.delete(call)
    db_session.commit()

    db_session.refresh(follow_up)
    assert follow_up.source_call_id is None
