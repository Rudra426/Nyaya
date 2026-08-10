"""
Seeds the database with tracks and ~150 mock cases so dashboards look
populated for the demo. Run once after starting with a fresh dcm.db.
"""
import random
from datetime import datetime, timedelta

from database import SessionLocal, engine, Base
import models

Base.metadata.create_all(bind=engine)
db = SessionLocal()

tracks = [
    models.Track(code="FAST", name="Fast Track", sla_days=90, max_hearings=3, weight=3),
    models.Track(code="REGULAR", name="Regular Track", sla_days=365, max_hearings=6, weight=2),
    models.Track(code="COMPLEX", name="Complex Track", sla_days=730, max_hearings=12, weight=1),
]
for t in tracks:
    if not db.query(models.Track).filter(models.Track.code == t.code).first():
        db.add(t)
db.commit()

case_types = ["CIVIL", "CRIMINAL", "FAMILY", "COMMERCIAL"]
urgencies = ["LOW", "NORMAL", "HIGH"]
track_codes = ["FAST", "REGULAR", "COMPLEX", None]

for i in range(150):
    cnr = f"DCM/2026/{1000 + i}"
    if db.query(models.Case).filter(models.Case.cnr == cnr).first():
        continue
    filing_dt = datetime.utcnow() - timedelta(days=random.randint(1, 500))
    case = models.Case(
        cnr=cnr,
        title=f"Case {i+1} - {random.choice(['Sharma vs State', 'Patel vs Bank', 'Union vs Kumar', 'Estate Dispute'])}",
        case_type=random.choice(case_types),
        track_code=random.choice(track_codes),
        stage=random.choice(["FILED", "HEARING", "ARGUMENTS", "DISPOSED"]),
        filing_dt=filing_dt,
        urgency=random.choice(urgencies),
        parties_count=random.randint(1, 8),
        is_scheduled=random.choice([0, 1]),
    )
    db.add(case)

db.commit()
db.close()
print("Seeded tracks and 150 mock cases into dcm.db")
