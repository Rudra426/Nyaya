"""
/api/v1/schedule — hearings, slots, conflicts.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from pydantic import BaseModel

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
    
    # Query how many hearings already exist on next_day initially
    existing_today = db.query(models.Hearing).filter(
        models.Hearing.date >= next_day.replace(hour=0, minute=0, second=0),
        models.Hearing.date < next_day.replace(hour=23, minute=59, second=59),
    ).count()

    JUDGES = [1, 2, 3] # Pool of judges
    daily_capacity = len(WORKING_HOURS) * len(JUDGES)

    for case in unscheduled:
        while next_day.weekday() >= 5 or existing_today >= daily_capacity:
            next_day += timedelta(days=1)
            # Re-check db for the new day
            existing_today = db.query(models.Hearing).filter(
                models.Hearing.date >= next_day.replace(hour=0, minute=0, second=0),
                models.Hearing.date < next_day.replace(hour=23, minute=59, second=59),
            ).count()

        slot_idx = (existing_today // len(JUDGES)) % len(WORKING_HOURS)
        judge_idx = existing_today % len(JUDGES)
        
        slot = WORKING_HOURS[slot_idx]
        assigned_judge = JUDGES[judge_idx]

        hearing_dt = next_day.replace(
            hour=int(slot.split(":")[0]), minute=int(slot.split(":")[1]), second=0
        )

        db.add(models.Hearing(case_id=case.cnr, judge_id=assigned_judge, date=hearing_dt, slot=slot, status="SCHEDULED"))
        case.is_scheduled = 1
        db.add(models.CaseEvent(case_id=case.cnr, type="HEARING_SET", date=datetime.utcnow()))
        
        existing_today += 1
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

class RescheduleRequest(BaseModel):
    new_date: str  # YYYY-MM-DD

@router.put("/hearings/{hearing_id}")
def reschedule_hearing(hearing_id: int, payload: RescheduleRequest, db: Session = Depends(get_db)):
    hearing = db.query(models.Hearing).filter(models.Hearing.id == hearing_id).first()
    if not hearing:
        raise HTTPException(status_code=404, detail="Hearing not found")
    
    try:
        new_dt = datetime.strptime(payload.new_date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format, use YYYY-MM-DD")
    
    hearing.date = datetime.combine(new_dt, hearing.date.time())
    
    # Check SLA breach
    case = db.query(models.Case).filter(models.Case.cnr == hearing.case_id).first()
    sla_breached = False
    sla_days = 0
    if case and case.track:
        sla_days = case.track.sla_days
        # calculate days between filing and new hearing date
        if (hearing.date - case.filing_dt).days > sla_days:
            sla_breached = True
            
    db.commit()
    return {
        "hearing_id": hearing_id, 
        "new_date": str(hearing.date), 
        "sla_breached": sla_breached, 
        "sla_days": sla_days
    }
