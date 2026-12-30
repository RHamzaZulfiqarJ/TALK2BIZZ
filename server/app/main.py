from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.core.errors import register_error_handlers
from app.routes.agent_configs import router as agent_configs_router
from app.routes.auth import router as auth_router
from app.routes.businesses import router as businesses_router
from app.routes.health import router as health_router
from app.routes.users import router as users_router

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_error_handlers(app)

# One router per module, mounted under /api/<area> (docs/modules.md).
app.include_router(health_router, prefix="/api/health", tags=["Health"])
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users_router, prefix="/api/users", tags=["Users"])
app.include_router(agent_configs_router, prefix="/api/agent-configs", tags=["Agent configs"])
app.include_router(businesses_router, prefix="/api/businesses", tags=["Businesses"])


@app.get("/")
def home():
    return {"message": "TALK2BIZZ backend is running"}
