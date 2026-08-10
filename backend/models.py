"""
All SQLAlchemy ORM models in one file for a lean hackathon prototype.
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class Track(Base):
    __tablename__ = "tracks"

    code = Column(String, primary_key=True, index=True)  # e.g. FAST, REGULAR, COMPLEX
    name = Column(String, nullable=False)
    sla_days = Column(Integer, nullable=False)
    max_hearings = Column(Integer, default=5)
    weight = Column(Integer, default=1)
    rules_json = Column(Text, nullable=True)

    cases = relationship("Case", back_populates="track")


class Case(Base):
    __tablename__ = "cases"

    cnr = Column(String, primary_key=True, index=True)  # Case Number Register (unique ID)
    title = Column(String, nullable=False)
    case_type = Column(String, nullable=False)
    track_code = Column(String, ForeignKey("tracks.code"), nullable=True)
    stage = Column(String, default="FILED")
    filing_dt = Column(DateTime, default=datetime.utcnow)
    urgency = Column(String, default="NORMAL")  # LOW / NORMAL / HIGH
    parties_count = Column(Integer, default=2)
    judge_id = Column(Integer, nullable=True)
    is_scheduled = Column(Integer, default=0)  # 0/1 flag

    track = relationship("Track", back_populates="cases")
    events = relationship("CaseEvent", back_populates="case")
    hearings = relationship("Hearing", back_populates="case")


class CaseEvent(Base):
    __tablename__ = "case_events"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(String, ForeignKey("cases.cnr"))
    type = Column(String, nullable=False)  # FILED / TRACK_ASSIGNED / HEARING_SET / ORDER_PASSED
    date = Column(DateTime, default=datetime.utcnow)
    metadata_json = Column(Text, nullable=True)
    track_at_event = Column(String, nullable=True)

    case = relationship("Case", back_populates="events")


class Hearing(Base):
    __tablename__ = "hearings"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(String, ForeignKey("cases.cnr"))
    judge_id = Column(Integer, nullable=True)
    date = Column(DateTime, nullable=False)
    slot = Column(String, nullable=True)
    status = Column(String, default="SCHEDULED")  # SCHEDULED / DONE / ADJOURNED

    case = relationship("Case", back_populates="hearings")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String, nullable=False)
    entity_id = Column(String, nullable=False)
    action = Column(String, nullable=False)
    actor_id = Column(String, nullable=True)
    before_json = Column(Text, nullable=True)
    after_json = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False)  # JUDGE / CLERK / REGISTRY / ADMIN / PUBLIC
