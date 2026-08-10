# DCM Backend — Hackathon Prototype

## Setup

```bash
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Run order

```bash
python ml/train_model.py      # 1. train RF track classifier -> ml/model.pkl
python seed_data.py           # 2. create tables + seed 150 mock cases
uvicorn main:app --reload     # 3. start API on http://localhost:8000
python scheduler.py           # 4. (separate terminal) run scheduler once, or add --loop
```

API docs auto-generated at `http://localhost:8000/docs`.

## Key endpoints

- `POST /api/v1/cases/` — file a new case
- `POST /api/v1/tracks/{cnr}/classify` — RF-classify case into FAST/REGULAR/COMPLEX with reasons
- `PUT /api/v1/tracks/{cnr}/override` — judge/registrar manual override (audit-logged)
- `POST /api/v1/schedule/run` — trigger scheduler to assign hearing slots to unscheduled cases
- `GET /api/v1/analytics/pendency` — pendency + stage breakdown for Admin dashboard
- `GET /api/v1/analytics/sla-breaches` — cases exceeding their track's SLA

## Notes

- SQLite (`dcm.db`) used for zero-config demo; swap `database.py` DSN for Postgres if needed.
- No Celery/Redis — `scheduler.py` is a plain script hitting the `/schedule/run` endpoint, simulating the background worker.
- SHAP dependency listed but `ml/predict.py` uses feature-importance as a lightweight explainability fallback to avoid extra setup time; swap in real `shap.TreeExplainer` if time allows.
