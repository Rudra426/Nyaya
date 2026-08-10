"""
/api/v1/analytics — dashboards, bottlenecks, SLA adherence.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime

from database import get_db
import models

router = APIRouter(prefix="/api/v1/analytics", tags=["analytics"])


@router.get("/pendency")
def pendency_summary(db: Session = Depends(get_db)):
    total = db.query(models.Case).count()
    by_stage = (
        db.query(models.Case.stage, func.count(models.Case.cnr))
        .group_by(models.Case.stage).all()
    )
    return {"total_cases": total, "by_stage": dict(by_stage)}


@router.get("/track-distribution")
def track_distribution(db: Session = Depends(get_db)):
    rows = (
        db.query(models.Case.track_code, func.count(models.Case.cnr))
        .group_by(models.Case.track_code).all()
    )
    return {"distribution": dict(rows)}


@router.get("/sla-breaches")
def sla_breaches(db: Session = Depends(get_db)):
    """Cases past their track's SLA days since filing, still not disposed."""
    cases = db.query(models.Case).join(models.Track, isouter=True).all()
    breaches = []
    now = datetime.utcnow()
    for c in cases:
        if c.track and c.stage != "DISPOSED":
            days_open = (now - c.filing_dt).days
            if days_open > c.track.sla_days:
                breaches.append({"cnr": c.cnr, "days_open": days_open, "sla_days": c.track.sla_days})
    return {"breaches": breaches}


@router.get("/judge-load")
def judge_load(db: Session = Depends(get_db)):
    rows = (
        db.query(models.Hearing.judge_id, func.count(models.Hearing.id))
        .group_by(models.Hearing.judge_id).all()
    )
    return {"judge_load": dict(rows)}
