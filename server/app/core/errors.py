"""Error responses. Every error body is {"detail": ...} (docs/conventions.md).

- HTTPException raised by controllers: FastAPI's default, e.g. {"detail": "Not logged in."}
- Request validation (422): FastAPI's default list of field errors, which the client
  maps to form fields.
- A database rule broken (IntegrityError): 409 with the constraint name, so the
  client and logs can tell which rule failed. Controllers should check rules
  first and return a clearer message; this is the safety net.
- Anything else: 500 with a generic message. Details go to the server log only.
"""

import logging
import re

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError

logger = logging.getLogger("talk2bizz")

# Constraint names follow the naming convention in app/database.py.
_CONSTRAINT_NAME = re.compile(r"\b((?:ck|uq|fk|pk|ex)_[a-z0-9_]+)")


def constraint_name(error: IntegrityError) -> str | None:
    """Name of the broken constraint, from PostgreSQL diagnostics or the message."""
    diag = getattr(error.orig, "diag", None)
    name = getattr(diag, "constraint_name", None)
    if name:
        return name
    match = _CONSTRAINT_NAME.search(str(error.orig))
    return match.group(1) if match else None


async def integrity_error_handler(request: Request, error: IntegrityError) -> JSONResponse:
    name = constraint_name(error)
    # Only the constraint name is logged: parameter values may be personal data.
    logger.warning("Integrity error on %s %s: %s", request.method, request.url.path, name)
    detail = "This change breaks a data rule or conflicts with existing data."
    if name:
        detail += f" ({name})"
    return JSONResponse(status_code=409, content={"detail": detail})


async def unhandled_error_handler(request: Request, error: Exception) -> JSONResponse:
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Something went wrong on the server."})


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(IntegrityError, integrity_error_handler)
    app.add_exception_handler(Exception, unhandled_error_handler)
