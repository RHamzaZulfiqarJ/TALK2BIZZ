# TALK2BIZZ

Human-supervised CRM and AI calling agent. Full-stack app: **Next.js** client and **FastAPI** server.

## Project Structure

```text
TALK2BIZZ/
├── client/                      # Next.js 16 + React 19 + Tailwind 4
│   ├── app/
│   │   ├── page.tsx             # Landing page        → /
│   │   ├── login/               # Sign in             → /login
│   │   └── (dashboard)/         # Signed-in area (guarded by SessionProvider)
│   │       ├── layout.tsx       # Header, sidebar, session check
│   │       └── dashboard/       # /dashboard, /dashboard/{discover,leads,approvals,calling,calls}
│   ├── components/
│   │   ├── auth/SessionProvider.tsx
│   │   ├── landing/             # Landing page sections
│   │   └── ui/                  # shadcn components
│   └── lib/                     # api/ (typed client, one file per module), hooks/, status.ts
│
└── server/                      # FastAPI + SQLAlchemy + Alembic (PostgreSQL)
    ├── app/
    │   ├── main.py              # FastAPI app, CORS, routers
    │   ├── config.py            # Settings read from .env
    │   ├── database.py          # Engine, session, Base
    │   ├── core/                # Password/session security, auth dependency
    │   ├── models/              # SQLAlchemy tables
    │   ├── schemas/             # Pydantic request/response models
    │   ├── controllers/         # Business logic
    │   └── routes/              # HTTP endpoints
    ├── migrations/              # Alembic migrations
    ├── tests/                   # pytest (uses in-memory SQLite, never the real DB)
    ├── requirements.txt
    └── requirements-dev.txt
```

All routes are lowercase. Windows ignores letter case but Linux hosts such as
Vercel do not, so keep new route folders lowercase too.

## Documentation

| Document | Contents |
|---|---|
| [docs/conventions.md](docs/conventions.md) | Naming, keys, timestamps, money, schema-change workflow, API and test rules |
| [docs/database/erd.md](docs/database/erd.md) | ERD v2 (Mermaid). All 17 tables are implemented in `server/app/models/` |
| [docs/database/data-dictionary.md](docs/database/data-dictionary.md) | Allowed values, status transitions, business rules, extraction schema, privacy and retention |
| [docs/modules.md](docs/modules.md) | Module plan for v1: 13 modules split into 81 sub-modules (one pull request each), build order, milestones and status |
| [docs/decisions.md](docs/decisions.md) | Accepted, proposed and open decisions |

Read the conventions before adding a table or endpoint. Every schema change updates
the ERD in the same commit.

## Prerequisites

- Node.js and npm
- Miniconda with the `talk2bizz` environment (Python 3.14)
- A PostgreSQL database (Supabase)

## 1. Backend (FastAPI)

```bash
conda activate talk2bizz
cd server
cp .env.example .env          # then fill in DATABASE_URL
pip install -r requirements-dev.txt
alembic upgrade head          # create/upgrade the database tables
uvicorn app.main:app --reload
```

- API: http://localhost:8000
- Swagger docs: http://localhost:8000/docs

Run the tests:

```bash
python -m pytest -q
```

Load demo data for local development (an admin account, the default agent config
and 12 fictional sample businesses). Safe to run again; refused when
`APP_ENV=production`:

```bash
python -m app.seed --admin-email you@example.org --admin-password "choose-a-password"
```

Check the API and database: `GET http://localhost:8000/api/health` returns
`{"status": "ok", "database": "ok", ...}`, or 503 when the database is unreachable.
The same check is shown in the app under **Settings → System status**.

### Auth API

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/login` | Sign in with `{email, password}`; sets an httpOnly `session_token` cookie (24 h) |
| GET | `/api/auth/me` | Current user, or 401 |
| POST | `/api/auth/logout` | Revoke the session and clear the cookie |

### Users API (admin only)

| Method | Path | Description |
|---|---|---|
| GET | `/api/users` | Paginated list of users; filters `?role=admin\|operator` and `?is_active=true\|false`; removed users are never listed |
| POST | `/api/users` | Add a user: `{first_name, last_name, email, password}`. New accounts are operators; there is no public registration. The first admin comes from `python -m app.seed`. 409 if the email has an account. Returns 201 |
| PATCH | `/api/users/{id}` | Change `role` and/or `is_active`. Not allowed on your own account; at least one active admin must remain; deactivating signs the user out |
| DELETE | `/api/users/{id}` | Remove a user (soft delete): hidden from lists, signed out, cannot sign in, email stays taken. Not allowed on your own account or the last active admin. Returns 204 |

### Agent configs API (reading: any signed-in user; changes: admin only)

| Method | Path | Description |
|---|---|---|
| GET | `/api/agent-configs` | Paginated list: the latest version of each config, by name. `?all_versions=true` includes older versions (newest first); `?name=` narrows to one config |
| GET | `/api/agent-configs/{id}` | One config version, including older ones (calls keep pointing to the version they used) |
| POST | `/api/agent-configs` | Admin: create a new config as version 1. Names are unique ignoring case (409 if taken). The maximum price must be at least the minimum, prices are not negative, and the discount is 0-100 with up to 2 decimals (422 on the field). Returns 201 |
| POST | `/api/agent-configs/{id}/versions` | Admin: save changes as the next version. Send only the fields to change; the rest is copied from `{id}`, which can be an older version. The name cannot change. 409 if nothing differs from the latest version. Returns 201 |
| PATCH | `/api/agent-configs/{id}` | Admin: switch one version on or off with `is_active`; nothing else can be changed |

### Businesses API (any signed-in user)

| Method | Path | Description |
|---|---|---|
| GET | `/api/businesses` | Paginated list, newest first. Filters: `lead_status`, `city` (ignores case), `search` (part of the name) |
| GET | `/api/businesses/{id}` | One business with its `contacts` and `status_history` (newest first) |

Optional settings in `.env`: `APP_ENV` (`development`, `test` or `production`),
`CORS_ORIGINS`, `SESSION_COOKIE_SECURE` (set `true` behind HTTPS), `SESSION_HOURS`.
See `.env.example`.

## 2. Frontend (Next.js)

```bash
cd client
cp .env.example .env.local    # NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

- App: http://localhost:3000

Open the app at `http://localhost:3000`, not `127.0.0.1`. The session cookie
only reaches the API when the client and API use the same host name
(`localhost`).

## Development Notes

- Keep both servers running during development.
- Create a new Alembic migration after changing a model:
  `alembic revision --autogenerate -m "describe change"`, then `alembic upgrade head`.
- The dashboard pages other than Settings still show sample data; they are not yet backed by API endpoints.
