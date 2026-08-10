"""
FastAPI entrypoint. Mounts all routers, creates tables on startup.
Run with: uvicorn main:app --reload
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
from routers import cases, tracks, schedule, analytics, auth

Base.metadata.create_all(bind=engine)

app = FastAPI(title="DCM - Differentiated Case Flow Management", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(cases.router)
app.include_router(tracks.router)
app.include_router(schedule.router)
app.include_router(analytics.router)


@app.get("/")
def root():
    return {"status": "DCM backend running", "docs": "/docs"}
