"""
/api/v1/tracks — classify, override, explain.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import json

from database import get_db
import models, schemas
from ml.predict import classify_case, explain_case

router = APIRouter(prefix="/api/v1/tracks", tags=["tracks"])


@router.get("/", response_model=list[schemas.TrackOut])
def list_tracks(db: Session = Depends(get_db)):
    return db.query(models.Track).all()


@router.post("/{cnr:path}/classify", response_model=schemas.TrackClassifyResult)
def classify(cnr: str, db: Session = Depends(get_db)):
    case = db.query(models.Case).filter(models.Case.cnr == cnr).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    result = classify_case(case)
    case.track_code = result["predicted_track"]
    db.add(models.CaseEvent(
        case_id=cnr, type="TRACK_ASSIGNED", date=datetime.utcnow(),
        track_at_event=result["predicted_track"]
    ))
    db.commit()
    return schemas.TrackClassifyResult(
        cnr=cnr,
        predicted_track=result["predicted_track"],
        confidence=result["confidence"],
        reasons=result["reasons"],
    )


@router.put("/{cnr:path}/override")
def override_track(cnr: str, new_track: str, actor_id: str, db: Session = Depends(get_db)):
    case = db.query(models.Case).filter(models.Case.cnr == cnr).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    before = case.track_code
    case.track_code = new_track
    db.add(models.AuditLog(
        entity_type="case", entity_id=cnr, action="TRACK_OVERRIDE",
        actor_id=actor_id, before_json=before, after_json=new_track
    ))
    db.commit()
    return {"cnr": cnr, "track_code": new_track}


@router.get("/{cnr:path}/explain")
def explain(cnr: str, db: Session = Depends(get_db)):
    case = db.query(models.Case).filter(models.Case.cnr == cnr).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return explain_case(case)
