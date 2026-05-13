from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.routers import auth, forecasts, analysis, dashboard
from app.routers import settings as settings_router

app = FastAPI(
    title="ForecastIQ API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(forecasts.router, prefix=f"{settings.API_V1_STR}/forecasts", tags=["forecasts"])
app.include_router(analysis.router, prefix=f"{settings.API_V1_STR}/analyses", tags=["analyses"])
app.include_router(dashboard.router, prefix=f"{settings.API_V1_STR}/dashboard", tags=["dashboard"])
app.include_router(settings_router.router, prefix=f"{settings.API_V1_STR}/settings", tags=["settings"])

@app.get("/health")
def health_check():
    return {"status": "ok"}
