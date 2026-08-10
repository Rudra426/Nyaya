"""
/api/v1/schedule — hearings, slots, conflicts.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from database import get_db
import models, schemas

router = APIRouter(prefix="/api/v1/schedule", tags=["schedule"])

WORKING_HOURS = ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00"]


@router.post("/run")
def run_scheduler(db: Session = Depends(get_db)):
    """
    Lightweight scheduler: picks unscheduled cases ordered by track weight (SLA urgency),
    assigns the next available slot. Replaces the Celery worker for the prototype —
    trigger manually from Admin dashboard or a cron job.
    """
    unscheduled = (
        db.query(models.Case)
        .filter(models.Case.is_scheduled == 0)
        .join(models.Track, models.Case.track_code == models.Track.code, isouter=True)
        .order_by(models.Track.weight.desc().nullslast())
        .all()
    )

    scheduled_count = 0
    next_day = datetime.utcnow() + timedelta(days=1)

    for case in unscheduled:
        existing_today = db.query(models.Hearing).filter(
            models.Hearing.date >= next_day.replace(hour=0, minute=0, second=0),
            models.Hearing.date < next_day.replace(hour=23, minute=59, second=59),
        ).count()

        if existing_today >= len(WORKING_HOURS):
            next_day += timedelta(days=1)
            existing_today = 0

        slot = WORKING_HOURS[existing_today % len(WORKING_HOURS)]
        hearing_dt = next_day.replace(
            hour=int(slot.split(":")[0]), minute=int(slot.split(":")[1]), second=0
        )

        db.add(models.Hearing(case_id=case.cnr, date=hearing_dt, slot=slot, status="SCHEDULED"))
        case.is_scheduled = 1
        db.add(models.CaseEvent(case_id=case.cnr, type="HEARING_SET", date=datetime.utcnow()))
        scheduled_count += 1

    db.commit()
    return {"scheduled": scheduled_count}


@router.get("/hearings", response_model=list[schemas.HearingOut])
def list_hearings(db: Session = Depends(get_db)):
    return db.query(models.Hearing).all()


@router.get("/conflicts")
def check_conflicts(db: Session = Depends(get_db)):
    """Returns judge/slot double-bookings for the same date+slot+judge."""
    hearings = db.query(models.Hearing).all()
    seen = {}
    conflicts = []
    for h in hearings:
        key = (h.judge_id, h.date.date(), h.slot)
        if key in seen:
            conflicts.append({"hearing_ids": [seen[key], h.id], "date": str(h.date.date()), "slot": h.slot})
        else:
            seen[key] = h.id
    return {"conflicts": conflicts}
