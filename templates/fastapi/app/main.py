# app/main.py — Punto de entrada de la aplicación FastAPI
# Registra routers, configura CORS y arranca el servidor

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.models.database import Base, engine
from app.routers import auth, users


# ── Crear tablas al arrancar (en producción usa Alembic) ─────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: crear tablas si no existen
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown (limpieza si es necesario)


# ── Instancia principal de FastAPI ────────────────────────────────────────────
app = FastAPI(
    title="{{PROJECT_NAME}} API",
    description="API generada con **create-mystack** — FastAPI + PostgreSQL + JWT",
    version="1.0.0",
    lifespan=lifespan,
    # Swagger UI en /docs, ReDoc en /redoc
)

# ── CORS — ajusta los orígenes en producción ──────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Cambiar a dominios específicos en producción
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router,  prefix="/auth",  tags=["auth"])
app.include_router(users.router, prefix="/users", tags=["users"])


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/", tags=["health"])
def health_check():
    """Verifica que el servidor esté activo."""
    from datetime import datetime, timezone
    return {"status": "ok", "timestamp": datetime.now(timezone.utc).isoformat()}
