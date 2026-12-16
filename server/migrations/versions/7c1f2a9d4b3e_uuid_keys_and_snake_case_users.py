"""UUID keys and snake_case columns for users and user_sessions

Moves the auth tables to the project conventions (docs/conventions.md):
UUID primary keys, snake_case column names without a table prefix, named
constraints, soft delete through deleted_at, and a role column.

Existing user accounts are copied across with new UUIDs and their password
hashes kept. Sessions are discarded, so everyone signs in again.
PostgreSQL only (uses gen_random_uuid(), built in since PostgreSQL 13).

Revision ID: 7c1f2a9d4b3e
Revises: e6a04a203afd
Create Date: 2026-12-16 00:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7c1f2a9d4b3e'
down_revision: Union[str, Sequence[str], None] = 'e6a04a203afd'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'users_new',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('first_name', sa.String(length=100), nullable=False),
        sa.Column('last_name', sa.String(length=100), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('password_hash', sa.String(length=255), nullable=False),
        sa.Column('role', sa.String(length=20), server_default='admin', nullable=False),
        sa.Column('is_active', sa.Boolean(), server_default='true', nullable=False),
        sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.CheckConstraint("role IN ('admin', 'operator')", name=op.f('ck_users_role_allowed')),
        # Temporary name: the old table may still own pk_users until it is dropped.
        sa.PrimaryKeyConstraint('id', name=op.f('pk_users_new')),
        sa.UniqueConstraint('email', name=op.f('uq_users_email')),
    )

    op.execute(
        """
        INSERT INTO users_new
            (id, first_name, last_name, email, password_hash, role,
             is_active, deleted_at, created_at, updated_at)
        SELECT
            gen_random_uuid(), user_fname, user_lname, lower(user_email), user_password, 'admin',
            "user_isActive", CASE WHEN "user_isDeleted" THEN now() END, created_at, updated_at
        FROM users
        """
    )

    op.drop_table('user_sessions')
    op.drop_table('users')
    op.rename_table('users_new', 'users')
    op.execute('ALTER TABLE users RENAME CONSTRAINT pk_users_new TO pk_users')

    op.create_table(
        'user_sessions',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('user_id', sa.Uuid(), nullable=False),
        sa.Column('token_hash', sa.String(length=64), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('revoked_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(
            ['user_id'], ['users.id'],
            name=op.f('fk_user_sessions_user_id_users'),
            ondelete='CASCADE',
        ),
        sa.PrimaryKeyConstraint('id', name=op.f('pk_user_sessions')),
        sa.UniqueConstraint('user_id', name=op.f('uq_user_sessions_user_id')),
        sa.UniqueConstraint('token_hash', name=op.f('uq_user_sessions_token_hash')),
    )


def downgrade() -> None:
    """Back to integer keys. Accounts are kept (renumbered); sessions are discarded."""
    op.create_table(
        'users_old',
        sa.Column('user_id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('user_fname', sa.String(length=100), nullable=False),
        sa.Column('user_lname', sa.String(length=100), nullable=False),
        sa.Column('user_email', sa.String(length=255), nullable=False),
        sa.Column('user_password', sa.String(length=255), nullable=False),
        sa.Column('user_isActive', sa.Boolean(), server_default='true', nullable=False),
        sa.Column('user_isDeleted', sa.Boolean(), server_default='false', nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('user_id', name=op.f('users_old_pkey')),
    )

    op.execute(
        """
        INSERT INTO users_old
            (user_fname, user_lname, user_email, user_password,
             "user_isActive", "user_isDeleted", created_at, updated_at)
        SELECT first_name, last_name, email, password_hash,
               is_active, deleted_at IS NOT NULL, created_at, updated_at
        FROM users
        ORDER BY created_at
        """
    )

    op.drop_table('user_sessions')
    op.drop_table('users')
    op.rename_table('users_old', 'users')
    op.execute('ALTER TABLE users RENAME CONSTRAINT users_old_pkey TO users_pkey')
    op.execute('ALTER SEQUENCE users_old_user_id_seq RENAME TO users_user_id_seq')
    op.create_index(op.f('ix_users_user_email'), 'users', ['user_email'], unique=True)
    op.create_index(op.f('ix_users_user_id'), 'users', ['user_id'], unique=False)

    op.create_table(
        'user_sessions',
        sa.Column('session_id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('session_token_hash', sa.String(length=64), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('is_revoked', sa.Boolean(), server_default='false', nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('session_id'),
        sa.UniqueConstraint('session_token_hash'),
    )
    op.create_index(op.f('ix_user_sessions_user_id'), 'user_sessions', ['user_id'], unique=True)
