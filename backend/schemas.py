"""
Pydantic request/response schemas.
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class TrackOut(BaseModel):
    code: str
    name: str
    sla_days: int
    max_hearings: int
    weight: int

    class Config:
        from_attributes = True


class CaseCreate(BaseModel):
    cnr: str
    title: str
    case_type: str
    urgency: str = "NORMAL"
    parties_count: int = 2


class CaseOut(BaseModel):
    cnr: str
    title: str
    case_type: str
    track_code: Optional[str]
    stage: str
    filing_dt: datetime
    urgency: str
    is_scheduled: int

    class Config:
        from_attributes = True


class TrackClassifyResult(BaseModel):
    cnr: str
    predicted_track: str
    confidence: float
    reasons: list[str]


class HearingOut(BaseModel):
    id: int
    case_id: str
    judge_id: Optional[int]
    date: datetime
    slot: Optional[str]
    status: str

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
