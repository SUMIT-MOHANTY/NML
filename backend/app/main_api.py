from fastapi import FastAPI
from app.routers import auth

def create_api_app():
    app = FastAPI(title="Passport Office API")

    # Include routers
    app.include_router(auth.router, prefix="/api/auth", tags=["auth"])

    return app
