# TALK2BIZZ

Full-stack application built with **Next.js** (Frontend) and **FastAPI** (Backend).

## Prerequisites

- Node.js and npm
- Miniconda
- Python 3.14
- uv

## Project Structure

```text
TALK2BIZZ/
├── client/
│   ├── src/
│   ├── package.json
│   └── ...
│
└── server/
    ├── src/
    │   └── server/
    │       ├── __init__.py
    │       └── main.py
    ├── pyproject.toml
    └── README.md
```

## Running the Application

Both client and server must run simultaneously in separate terminals.

### 1. Start the Backend (FastAPI)

Open Terminal 1 and navigate to the project root.

Activate the Conda environment:

```bash
conda activate talk2bizz
```

Navigate to the server directory:

```bash
cd server
```

Start the FastAPI development server:

```bash
python -m uvicorn server.main:app --reload --app-dir src
```

Backend URLs:

- API: http://127.0.0.1:8000
- Swagger Documentation: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

### 2. Start the Frontend (Next.js)

Open Terminal 2 and navigate to the project root.

Navigate to the client directory:

```bash
cd client
```

Install dependencies (first time only):

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

- Application: http://localhost:3000

## Environment Configuration

### Backend

Python environment:

- Environment Manager: Miniconda
- Environment Name: talk2bizz
- Python Version: 3.14
- Package Manager: uv

Install additional Python dependencies:

```bash
uv pip install package-name
```

### Frontend

Install additional Node.js dependencies:

```bash
npm install package-name
```

## Development Notes

- Keep both terminals running during development.
- Fast
