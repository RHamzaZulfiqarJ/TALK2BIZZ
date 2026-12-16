"""CRM tables from ERD v2

Creates the 15 tables designed in docs/database/erd.md: businesses, contacts,
searches and results, analyses, lead status history, agent configs, call
approvals, calls, call turns, call events, call extractions, follow-ups,
meetings and notifications. Allowed values and rules are in
docs/database/data-dictionary.md.

The meetings overlap rule (R7) needs the btree_gist extension and is added
separately in a3d5e7f9b1c2.

Generated with alembic --autogenerate, then reviewed: JSONB text type import,
now() defaults, and the circular contacts <-> calls foreign key.

Revision ID: 5b8e2c4d6f10
Revises: 7c1f2a9d4b3e
Create Date: 2026-12-16 22:31:17.705590

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '5b8e2c4d6f10'
down_revision: Union[str, Sequence[str], None] = '7c1f2a9d4b3e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('businesses',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('name', sa.String(length=255), nullable=False),
    sa.Column('industry', sa.String(length=100), nullable=True),
    sa.Column('description', sa.Text(), nullable=True),
    sa.Column('address', sa.Text(), nullable=True),
    sa.Column('city', sa.String(length=100), nullable=True),
    sa.Column('country', sa.String(length=2), server_default='PK', nullable=False),
    sa.Column('website_url', sa.Text(), nullable=True),
    sa.Column('social_media_url', sa.Text(), nullable=True),
    sa.Column('source', sa.String(length=50), nullable=True),
    sa.Column('external_id', sa.String(length=255), nullable=True),
    sa.Column('lead_status', sa.String(length=30), server_default='discovered', nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("lead_status IN ('discovered', 'analysed', 'shortlisted', 'rejected', 'approved_for_calling', 'contacted', 'callback_scheduled', 'qualified', 'meeting_booked', 'not_interested', 'do_not_contact', 'closed')", name=op.f('ck_businesses_lead_status_allowed')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_businesses')),
    sa.UniqueConstraint('source', 'external_id', name=op.f('uq_businesses_source'))
    )
    op.create_index(op.f('ix_businesses_lead_status'), 'businesses', ['lead_status'], unique=False)
    op.create_table('agent_configs',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('name', sa.String(length=100), nullable=False),
    sa.Column('version', sa.Integer(), nullable=False),
    sa.Column('persona_name', sa.String(length=100), nullable=False),
    sa.Column('organisation_name', sa.String(length=200), nullable=False),
    sa.Column('offering_summary', sa.Text(), nullable=False),
    sa.Column('disclosure_text', sa.Text(), nullable=False),
    sa.Column('min_price_pkr', sa.Integer(), nullable=False),
    sa.Column('max_price_pkr', sa.Integer(), nullable=False),
    sa.Column('max_discount_pct', sa.Numeric(precision=5, scale=2), server_default='0', nullable=False),
    sa.Column('script_goals', sa.Text(), nullable=True),
    sa.Column('is_active', sa.Boolean(), server_default='true', nullable=False),
    sa.Column('created_by', sa.Uuid(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('max_discount_pct BETWEEN 0 AND 100', name=op.f('ck_agent_configs_max_discount_pct_range')),
    sa.CheckConstraint('min_price_pkr <= max_price_pkr', name=op.f('ck_agent_configs_price_range_ordered')),
    sa.CheckConstraint('min_price_pkr >= 0', name=op.f('ck_agent_configs_min_price_not_negative')),
    sa.CheckConstraint('version >= 1', name=op.f('ck_agent_configs_version_positive')),
    sa.ForeignKeyConstraint(['created_by'], ['users.id'], name=op.f('fk_agent_configs_created_by_users')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_agent_configs')),
    sa.UniqueConstraint('name', 'version', name=op.f('uq_agent_configs_name'))
    )
    op.create_table('business_analyses',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('business_id', sa.Uuid(), nullable=False),
    sa.Column('status', sa.String(length=20), server_default='pending', nullable=False),
    sa.Column('model_name', sa.String(length=100), nullable=True),
    sa.Column('model_version', sa.String(length=100), nullable=True),
    sa.Column('prompt_version', sa.String(length=50), nullable=True),
    sa.Column('business_profile', sa.Text(), nullable=True),
    sa.Column('products_services', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.Column('strengths', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.Column('weaknesses_or_risks', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.Column('opportunities', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.Column('evidence_sources', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.Column('opportunity_score', sa.Numeric(precision=5, scale=2), nullable=True),
    sa.Column('confidence_or_limitations', sa.Text(), nullable=True),
    sa.Column('analyzed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("status IN ('pending', 'completed', 'failed')", name=op.f('ck_business_analyses_status_allowed')),
    sa.CheckConstraint('opportunity_score BETWEEN 0 AND 100', name=op.f('ck_business_analyses_opportunity_score_range')),
    sa.ForeignKeyConstraint(['business_id'], ['businesses.id'], name=op.f('fk_business_analyses_business_id_businesses'), ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_business_analyses'))
    )
    op.create_index(op.f('ix_business_analyses_business_id'), 'business_analyses', ['business_id'], unique=False)
    op.create_table('business_searches',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('created_by', sa.Uuid(), nullable=False),
    sa.Column('keyword', sa.String(length=200), nullable=False),
    sa.Column('location', sa.String(length=200), nullable=False),
    sa.Column('source_scope', sa.String(length=100), nullable=True),
    sa.Column('status', sa.String(length=20), server_default='pending', nullable=False),
    sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('error', sa.Text(), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("status IN ('pending', 'running', 'completed', 'failed')", name=op.f('ck_business_searches_status_allowed')),
    sa.ForeignKeyConstraint(['created_by'], ['users.id'], name=op.f('fk_business_searches_created_by_users')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_business_searches'))
    )
    op.create_index(op.f('ix_business_searches_created_by'), 'business_searches', ['created_by'], unique=False)
    op.create_table('contacts',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('business_id', sa.Uuid(), nullable=False),
    sa.Column('name', sa.String(length=200), nullable=True),
    sa.Column('role', sa.String(length=20), server_default='unknown', nullable=False),
    sa.Column('phone', sa.String(length=16), nullable=True),
    sa.Column('email', sa.String(length=255), nullable=True),
    sa.Column('is_decision_maker', sa.Boolean(), server_default='false', nullable=False),
    sa.Column('consent_status', sa.String(length=20), server_default='unknown', nullable=False),
    sa.Column('consent_recorded_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('consent_note', sa.Text(), nullable=True),
    sa.Column('recording_consent', sa.Boolean(), server_default='false', nullable=False),
    sa.Column('do_not_contact', sa.Boolean(), server_default='false', nullable=False),
    sa.Column('dnc_requested_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('dnc_source_call_id', sa.Uuid(), nullable=True),
    sa.Column('dnc_reason', sa.Text(), nullable=True),
    sa.Column('retention_until', sa.DateTime(timezone=True), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("consent_status <> 'consented' OR consent_recorded_at IS NOT NULL", name=op.f('ck_contacts_consent_has_timestamp')),
    sa.CheckConstraint("consent_status IN ('unknown', 'consented', 'declined', 'withdrawn')", name=op.f('ck_contacts_consent_status_allowed')),
    sa.CheckConstraint("phone ~ '^\\+[1-9][0-9]{7,14}$'", name=op.f('ck_contacts_phone_e164')),
    sa.CheckConstraint("role IN ('owner', 'manager', 'staff', 'main_line', 'unknown')", name=op.f('ck_contacts_role_allowed')),
    sa.CheckConstraint('NOT do_not_contact OR dnc_requested_at IS NOT NULL', name=op.f('ck_contacts_dnc_has_timestamp')),
    sa.ForeignKeyConstraint(['business_id'], ['businesses.id'], name=op.f('fk_contacts_business_id_businesses'), ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_contacts')),
    sa.UniqueConstraint('business_id', 'phone', name=op.f('uq_contacts_business_id'))
    )
    op.create_index(op.f('ix_contacts_business_id'), 'contacts', ['business_id'], unique=False)
    op.create_table('lead_status_history',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('business_id', sa.Uuid(), nullable=False),
    sa.Column('changed_by', sa.Uuid(), nullable=True),
    sa.Column('previous_status', sa.String(length=30), nullable=True),
    sa.Column('new_status', sa.String(length=30), nullable=False),
    sa.Column('reason', sa.Text(), nullable=True),
    sa.Column('changed_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("new_status IN ('discovered', 'analysed', 'shortlisted', 'rejected', 'approved_for_calling', 'contacted', 'callback_scheduled', 'qualified', 'meeting_booked', 'not_interested', 'do_not_contact', 'closed')", name=op.f('ck_lead_status_history_new_status_allowed')),
    sa.CheckConstraint("previous_status IN ('discovered', 'analysed', 'shortlisted', 'rejected', 'approved_for_calling', 'contacted', 'callback_scheduled', 'qualified', 'meeting_booked', 'not_interested', 'do_not_contact', 'closed')", name=op.f('ck_lead_status_history_previous_status_allowed')),
    sa.ForeignKeyConstraint(['business_id'], ['businesses.id'], name=op.f('fk_lead_status_history_business_id_businesses'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['changed_by'], ['users.id'], name=op.f('fk_lead_status_history_changed_by_users')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_lead_status_history'))
    )
    op.create_index(op.f('ix_lead_status_history_business_id'), 'lead_status_history', ['business_id'], unique=False)
    op.create_table('call_approvals',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('contact_id', sa.Uuid(), nullable=False),
    sa.Column('agent_config_id', sa.Uuid(), nullable=False),
    sa.Column('requested_by', sa.Uuid(), nullable=True),
    sa.Column('decided_by', sa.Uuid(), nullable=True),
    sa.Column('status', sa.String(length=20), server_default='pending', nullable=False),
    sa.Column('decided_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('valid_until', sa.DateTime(timezone=True), nullable=True),
    sa.Column('max_attempts', sa.Integer(), server_default='1', nullable=False),
    sa.Column('rejection_reason', sa.Text(), nullable=True),
    sa.Column('notes', sa.Text(), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("status <> 'approved' OR (decided_by IS NOT NULL AND decided_at IS NOT NULL AND valid_until IS NOT NULL)", name=op.f('ck_call_approvals_approved_is_complete')),
    sa.CheckConstraint("status <> 'rejected' OR rejection_reason IS NOT NULL", name=op.f('ck_call_approvals_rejected_has_reason')),
    sa.CheckConstraint("status IN ('pending', 'approved', 'rejected', 'expired', 'revoked', 'used')", name=op.f('ck_call_approvals_status_allowed')),
    sa.CheckConstraint('max_attempts >= 1', name=op.f('ck_call_approvals_max_attempts_positive')),
    sa.ForeignKeyConstraint(['agent_config_id'], ['agent_configs.id'], name=op.f('fk_call_approvals_agent_config_id_agent_configs')),
    sa.ForeignKeyConstraint(['contact_id'], ['contacts.id'], name=op.f('fk_call_approvals_contact_id_contacts'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['decided_by'], ['users.id'], name=op.f('fk_call_approvals_decided_by_users')),
    sa.ForeignKeyConstraint(['requested_by'], ['users.id'], name=op.f('fk_call_approvals_requested_by_users')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_call_approvals'))
    )
    op.create_index(op.f('ix_call_approvals_contact_id'), 'call_approvals', ['contact_id'], unique=False)
    op.create_index(op.f('ix_call_approvals_status'), 'call_approvals', ['status'], unique=False)
    op.create_table('search_results',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('search_id', sa.Uuid(), nullable=False),
    sa.Column('business_id', sa.Uuid(), nullable=False),
    sa.Column('source', sa.String(length=50), nullable=False),
    sa.Column('source_record_url', sa.Text(), nullable=True),
    sa.Column('result_rank', sa.Integer(), nullable=True),
    sa.Column('raw_payload', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.ForeignKeyConstraint(['business_id'], ['businesses.id'], name=op.f('fk_search_results_business_id_businesses'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['search_id'], ['business_searches.id'], name=op.f('fk_search_results_search_id_business_searches'), ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_search_results')),
    sa.UniqueConstraint('search_id', 'business_id', name=op.f('uq_search_results_search_id'))
    )
    op.create_index(op.f('ix_search_results_business_id'), 'search_results', ['business_id'], unique=False)
    op.create_table('calls',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('approval_id', sa.Uuid(), nullable=False),
    sa.Column('contact_id', sa.Uuid(), nullable=False),
    sa.Column('attempt_number', sa.Integer(), nullable=False),
    sa.Column('system_variant', sa.String(length=20), nullable=False),
    sa.Column('model_versions', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('channel', sa.String(length=10), server_default='browser', nullable=False),
    sa.Column('direction', sa.String(length=10), server_default='outbound', nullable=False),
    sa.Column('provider_call_id', sa.String(length=100), nullable=True),
    sa.Column('status', sa.String(length=20), server_default='queued', nullable=False),
    sa.Column('agent_mode', sa.String(length=10), server_default='ai', nullable=False),
    sa.Column('taken_over_by', sa.Uuid(), nullable=True),
    sa.Column('takeover_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('ended_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('outcome', sa.String(length=20), nullable=True),
    sa.Column('summary', sa.Text(), nullable=True),
    sa.Column('quoted_price_pkr', sa.Integer(), nullable=True),
    sa.Column('discount_pct', sa.Numeric(precision=5, scale=2), nullable=True),
    sa.Column('failure_reason', sa.Text(), nullable=True),
    sa.Column('recording_uri', sa.Text(), nullable=True),
    sa.Column('recording_consent_confirmed', sa.Boolean(), server_default='false', nullable=False),
    sa.Column('retention_until', sa.DateTime(timezone=True), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("agent_mode <> 'human' OR (taken_over_by IS NOT NULL AND takeover_at IS NOT NULL)", name=op.f('ck_calls_takeover_is_complete')),
    sa.CheckConstraint("agent_mode IN ('ai', 'human')", name=op.f('ck_calls_agent_mode_allowed')),
    sa.CheckConstraint("channel IN ('browser', 'sip')", name=op.f('ck_calls_channel_allowed')),
    sa.CheckConstraint("direction IN ('outbound', 'inbound')", name=op.f('ck_calls_direction_allowed')),
    sa.CheckConstraint("outcome IN ('interested', 'not_interested', 'callback', 'do_not_contact', 'unclear')", name=op.f('ck_calls_outcome_allowed')),
    sa.CheckConstraint("status IN ('queued', 'ringing', 'in_progress', 'completed', 'no_answer', 'busy', 'failed', 'cancelled')", name=op.f('ck_calls_status_allowed')),
    sa.CheckConstraint("system_variant IN ('baseline_a', 'baseline_b', 'proposed')", name=op.f('ck_calls_system_variant_allowed')),
    sa.CheckConstraint('attempt_number >= 1', name=op.f('ck_calls_attempt_number_positive')),
    sa.CheckConstraint('discount_pct BETWEEN 0 AND 100', name=op.f('ck_calls_discount_pct_range')),
    sa.CheckConstraint('ended_at >= started_at', name=op.f('ck_calls_ends_after_start')),
    sa.CheckConstraint('quoted_price_pkr >= 0', name=op.f('ck_calls_quoted_price_not_negative')),
    sa.CheckConstraint('recording_uri IS NULL OR recording_consent_confirmed', name=op.f('ck_calls_recording_needs_consent')),
    sa.ForeignKeyConstraint(['approval_id'], ['call_approvals.id'], name=op.f('fk_calls_approval_id_call_approvals')),
    sa.ForeignKeyConstraint(['contact_id'], ['contacts.id'], name=op.f('fk_calls_contact_id_contacts')),
    sa.ForeignKeyConstraint(['taken_over_by'], ['users.id'], name=op.f('fk_calls_taken_over_by_users')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_calls')),
    sa.UniqueConstraint('approval_id', 'attempt_number', name=op.f('uq_calls_approval_id'))
    )
    op.create_index(op.f('ix_calls_contact_id'), 'calls', ['contact_id'], unique=False)
    op.create_index(op.f('ix_calls_status'), 'calls', ['status'], unique=False)
    # contacts and calls reference each other, so this key is added once both exist.
    op.create_foreign_key(
        op.f('fk_contacts_dnc_source_call_id_calls'),
        'contacts', 'calls', ['dnc_source_call_id'], ['id'],
        ondelete='SET NULL',
    )
    op.create_table('call_extractions',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('call_id', sa.Uuid(), nullable=False),
    sa.Column('schema_version', sa.String(length=20), nullable=False),
    sa.Column('model_version', sa.String(length=100), nullable=False),
    sa.Column('outcome', sa.String(length=20), nullable=False),
    sa.Column('fields', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=False),
    sa.Column('confirmed_fields', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.Column('confirmed_by', sa.Uuid(), nullable=True),
    sa.Column('confirmed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("outcome IN ('interested', 'not_interested', 'callback', 'do_not_contact', 'unclear')", name=op.f('ck_call_extractions_outcome_allowed')),
    sa.CheckConstraint('(confirmed_fields IS NULL AND confirmed_by IS NULL AND confirmed_at IS NULL) OR (confirmed_fields IS NOT NULL AND confirmed_by IS NOT NULL AND confirmed_at IS NOT NULL)', name=op.f('ck_call_extractions_confirmation_is_complete')),
    sa.ForeignKeyConstraint(['call_id'], ['calls.id'], name=op.f('fk_call_extractions_call_id_calls'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['confirmed_by'], ['users.id'], name=op.f('fk_call_extractions_confirmed_by_users')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_call_extractions'))
    )
    op.create_index(op.f('ix_call_extractions_call_id'), 'call_extractions', ['call_id'], unique=False)
    op.create_table('call_turns',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('call_id', sa.Uuid(), nullable=False),
    sa.Column('turn_index', sa.Integer(), nullable=False),
    sa.Column('speaker', sa.String(length=10), nullable=False),
    sa.Column('state', sa.String(length=20), nullable=True),
    sa.Column('text', sa.Text(), nullable=False),
    sa.Column('spoken_text', sa.Text(), nullable=True),
    sa.Column('intent', sa.String(length=30), nullable=True),
    sa.Column('asr_confidence', sa.Numeric(precision=4, scale=3), nullable=True),
    sa.Column('was_interrupted', sa.Boolean(), server_default='false', nullable=False),
    sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('ended_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("intent IN ('interested', 'price_objection', 'busy', 'already_has_solution', 'needs_someone_else', 'callback_request', 'do_not_contact', 'question', 'off_topic', 'other')", name=op.f('ck_call_turns_intent_allowed')),
    sa.CheckConstraint("speaker = 'agent' OR spoken_text IS NULL", name=op.f('ck_call_turns_spoken_text_only_for_agent')),
    sa.CheckConstraint("speaker = 'caller' OR intent IS NULL", name=op.f('ck_call_turns_intent_only_for_caller')),
    sa.CheckConstraint("speaker IN ('agent', 'caller')", name=op.f('ck_call_turns_speaker_allowed')),
    sa.CheckConstraint("state IN ('opening', 'disclosure', 'pitch', 'discovery', 'objection', 'negotiation', 'close', 'wrap_up')", name=op.f('ck_call_turns_state_allowed')),
    sa.CheckConstraint('asr_confidence BETWEEN 0 AND 1', name=op.f('ck_call_turns_asr_confidence_range')),
    sa.CheckConstraint('ended_at >= started_at', name=op.f('ck_call_turns_ends_after_start')),
    sa.CheckConstraint('turn_index >= 0', name=op.f('ck_call_turns_turn_index_not_negative')),
    sa.ForeignKeyConstraint(['call_id'], ['calls.id'], name=op.f('fk_call_turns_call_id_calls'), ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_call_turns')),
    sa.UniqueConstraint('call_id', 'turn_index', name=op.f('uq_call_turns_call_id'))
    )
    op.create_table('follow_ups',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('business_id', sa.Uuid(), nullable=False),
    sa.Column('contact_id', sa.Uuid(), nullable=True),
    sa.Column('source_call_id', sa.Uuid(), nullable=True),
    sa.Column('assigned_to', sa.Uuid(), nullable=False),
    sa.Column('type', sa.String(length=20), nullable=False),
    sa.Column('due_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('status', sa.String(length=20), server_default='open', nullable=False),
    sa.Column('reason', sa.Text(), nullable=True),
    sa.Column('notes', sa.Text(), nullable=True),
    sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("status <> 'done' OR completed_at IS NOT NULL", name=op.f('ck_follow_ups_done_has_timestamp')),
    sa.CheckConstraint("status IN ('open', 'done', 'cancelled')", name=op.f('ck_follow_ups_status_allowed')),
    sa.CheckConstraint("type IN ('callback', 'task')", name=op.f('ck_follow_ups_type_allowed')),
    sa.ForeignKeyConstraint(['assigned_to'], ['users.id'], name=op.f('fk_follow_ups_assigned_to_users')),
    sa.ForeignKeyConstraint(['business_id'], ['businesses.id'], name=op.f('fk_follow_ups_business_id_businesses'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['contact_id'], ['contacts.id'], name=op.f('fk_follow_ups_contact_id_contacts'), ondelete='SET NULL'),
    sa.ForeignKeyConstraint(['source_call_id'], ['calls.id'], name=op.f('fk_follow_ups_source_call_id_calls'), ondelete='SET NULL'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_follow_ups'))
    )
    op.create_index(op.f('ix_follow_ups_assigned_to'), 'follow_ups', ['assigned_to'], unique=False)
    op.create_index(op.f('ix_follow_ups_business_id'), 'follow_ups', ['business_id'], unique=False)
    op.create_table('meetings',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('business_id', sa.Uuid(), nullable=False),
    sa.Column('contact_id', sa.Uuid(), nullable=False),
    sa.Column('source_call_id', sa.Uuid(), nullable=True),
    sa.Column('organiser_id', sa.Uuid(), nullable=False),
    sa.Column('starts_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('ends_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('status', sa.String(length=20), server_default='proposed', nullable=False),
    sa.Column('location', sa.Text(), nullable=True),
    sa.Column('notes', sa.Text(), nullable=True),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("status IN ('proposed', 'confirmed', 'cancelled', 'completed')", name=op.f('ck_meetings_status_allowed')),
    sa.CheckConstraint('ends_at > starts_at', name=op.f('ck_meetings_ends_after_start')),
    sa.ForeignKeyConstraint(['business_id'], ['businesses.id'], name=op.f('fk_meetings_business_id_businesses'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['contact_id'], ['contacts.id'], name=op.f('fk_meetings_contact_id_contacts'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['organiser_id'], ['users.id'], name=op.f('fk_meetings_organiser_id_users')),
    sa.ForeignKeyConstraint(['source_call_id'], ['calls.id'], name=op.f('fk_meetings_source_call_id_calls'), ondelete='SET NULL'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_meetings'))
    )
    op.create_index(op.f('ix_meetings_contact_id'), 'meetings', ['contact_id'], unique=False)
    op.create_table('notifications',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('user_id', sa.Uuid(), nullable=False),
    sa.Column('type', sa.String(length=30), nullable=False),
    sa.Column('message', sa.Text(), nullable=False),
    sa.Column('call_id', sa.Uuid(), nullable=True),
    sa.Column('business_id', sa.Uuid(), nullable=True),
    sa.Column('read_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("type IN ('approval_needed', 'lead_qualified', 'callback_due', 'meeting_booked', 'call_failed', 'dnc_recorded')", name=op.f('ck_notifications_type_allowed')),
    sa.ForeignKeyConstraint(['business_id'], ['businesses.id'], name=op.f('fk_notifications_business_id_businesses'), ondelete='SET NULL'),
    sa.ForeignKeyConstraint(['call_id'], ['calls.id'], name=op.f('fk_notifications_call_id_calls'), ondelete='SET NULL'),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name=op.f('fk_notifications_user_id_users'), ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_notifications'))
    )
    op.create_index(op.f('ix_notifications_user_id'), 'notifications', ['user_id'], unique=False)
    op.create_table('call_events',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('call_id', sa.Uuid(), nullable=False),
    sa.Column('turn_id', sa.Uuid(), nullable=True),
    sa.Column('event_type', sa.String(length=30), nullable=False),
    sa.Column('occurred_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('offset_ms', sa.Integer(), nullable=False),
    sa.Column('payload', sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), 'postgresql'), nullable=True),
    sa.CheckConstraint("event_type IN ('call_started', 'call_ended', 'speech_start', 'speech_end', 'turn_end', 'asr_partial', 'asr_final', 'llm_first_token', 'llm_done', 'tts_first_chunk', 'first_audio_played', 'playback_finished', 'barge_in', 'playback_stopped', 'generation_cancelled', 'state_changed', 'rule_blocked', 'human_takeover', 'error')", name=op.f('ck_call_events_event_type_allowed')),
    sa.CheckConstraint('offset_ms >= 0', name=op.f('ck_call_events_offset_ms_not_negative')),
    sa.ForeignKeyConstraint(['call_id'], ['calls.id'], name=op.f('fk_call_events_call_id_calls'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['turn_id'], ['call_turns.id'], name=op.f('fk_call_events_turn_id_call_turns'), ondelete='SET NULL'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_call_events'))
    )
    op.create_index('ix_call_events_call_id_offset_ms', 'call_events', ['call_id', 'offset_ms'], unique=False)


def downgrade() -> None:
    """Drop the CRM tables (all their data is lost)."""
    op.drop_constraint(op.f('fk_contacts_dnc_source_call_id_calls'), 'contacts', type_='foreignkey')
    op.drop_index('ix_call_events_call_id_offset_ms', table_name='call_events')
    op.drop_table('call_events')
    op.drop_index(op.f('ix_notifications_user_id'), table_name='notifications')
    op.drop_table('notifications')
    op.drop_index(op.f('ix_meetings_contact_id'), table_name='meetings')
    op.drop_table('meetings')
    op.drop_index(op.f('ix_follow_ups_business_id'), table_name='follow_ups')
    op.drop_index(op.f('ix_follow_ups_assigned_to'), table_name='follow_ups')
    op.drop_table('follow_ups')
    op.drop_table('call_turns')
    op.drop_index(op.f('ix_call_extractions_call_id'), table_name='call_extractions')
    op.drop_table('call_extractions')
    op.drop_index(op.f('ix_calls_status'), table_name='calls')
    op.drop_index(op.f('ix_calls_contact_id'), table_name='calls')
    op.drop_table('calls')
    op.drop_index(op.f('ix_search_results_business_id'), table_name='search_results')
    op.drop_table('search_results')
    op.drop_index(op.f('ix_call_approvals_status'), table_name='call_approvals')
    op.drop_index(op.f('ix_call_approvals_contact_id'), table_name='call_approvals')
    op.drop_table('call_approvals')
    op.drop_index(op.f('ix_lead_status_history_business_id'), table_name='lead_status_history')
    op.drop_table('lead_status_history')
    op.drop_index(op.f('ix_contacts_business_id'), table_name='contacts')
    op.drop_table('contacts')
    op.drop_index(op.f('ix_business_searches_created_by'), table_name='business_searches')
    op.drop_table('business_searches')
    op.drop_index(op.f('ix_business_analyses_business_id'), table_name='business_analyses')
    op.drop_table('business_analyses')
    op.drop_table('agent_configs')
    op.drop_index(op.f('ix_businesses_lead_status'), table_name='businesses')
    op.drop_table('businesses')
