"""
/api/v1/cases — CRUD, events, hearings, orders.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import json

from database import get_db
import models, schemas

router = APIRouter(prefix="/api/v1/cases", tags=["cases"])


@router.post("/", response_model=schemas.CaseOut)
def create_case(case: schemas.CaseCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Case).filter(models.Case.cnr == case.cnr).first()
    if existing:
        raise HTTPException(status_code=400, detail="Case with this CNR already exists")

    db_case = models.Case(
        cnr=case.cnr,
        title=case.title,
        case_type=case.case_type,
        urgency=case.urgency,
        parties_count=case.parties_count,
        filing_dt=datetime.utcnow(),
        track_code="REGULAR",
    )
    db.add(db_case)
    db.add(models.CaseEvent(case_id=case.cnr, type="FILED", date=datetime.utcnow()))
    db.add(models.AuditLog(
        entity_type="case", entity_id=case.cnr, action="CREATE",
        actor_id="clerk", after_json=json.dumps(case.dict())
    ))
    db.commit()
    db.refresh(db_case)
    return db_case


@router.get("/", response_model=list[schemas.CaseOut])
def list_cases(db: Session = Depends(get_db)):
    return db.query(models.Case).all()


@router.get("/{cnr:path}", response_model=schemas.CaseOut)
def get_case(cnr: str, db: Session = Depends(get_db)):
    case = db.query(models.Case).filter(models.Case.cnr == cnr).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return case


@router.get("/{cnr:path}/events")
def get_case_events(cnr: str, db: Session = Depends(get_db)):
    events = db.query(models.CaseEvent).filter(models.CaseEvent.case_id == cnr).all()
    return [
        {"type": e.type, "date": e.date, "track_at_event": e.track_at_event}
        for e in events
    ]


@router.put("/{cnr:path}/stage")
def update_stage(cnr: str, stage: str, db: Session = Depends(get_db)):
    case = db.query(models.Case).filter(models.Case.cnr == cnr).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    before = case.stage
    case.stage = stage
    db.add(models.CaseEvent(case_id=cnr, type="STAGE_UPDATE", date=datetime.utcnow()))
    db.add(models.AuditLog(
        entity_type="case", entity_id=cnr, action="STAGE_UPDATE",
        before_json=before, after_json=stage
    ))
    db.commit()
    return {"cnr": cnr, "stage": stage}
