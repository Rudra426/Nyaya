"""
Trains a RandomForest classifier to predict case track (FAST/REGULAR/COMPLEX)
from case features. Run once to generate model.pkl before starting the API.
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib

np.random.seed(42)
n = 400

case_types = np.random.choice(["CIVIL", "CRIMINAL", "FAMILY", "COMMERCIAL"], n)
urgency = np.random.choice(["LOW", "NORMAL", "HIGH"], n, p=[0.3, 0.5, 0.2])
parties_count = np.random.randint(1, 10, n)
filing_gap_days = np.random.randint(0, 60, n)

def label_track(ct, urg, pc, gap):
    score = 0
    score += {"HIGH": 2, "NORMAL": 1, "LOW": 0}[urg]
    score += 1 if pc <= 2 else (0 if pc <= 5 else -1)
    score += 1 if gap < 10 else 0
    score += 1 if ct in ("FAMILY", "COMMERCIAL") else 0
    if score >= 4:
        return "FAST"
    elif score >= 2:
        return "REGULAR"
    return "COMPLEX"

tracks = [label_track(ct, u, p, g) for ct, u, p, g in zip(case_types, urgency, parties_count, filing_gap_days)]

df = pd.DataFrame({
    "case_type": case_types,
    "urgency": urgency,
    "parties_count": parties_count,
    "filing_gap_days": filing_gap_days,
    "track": tracks,
})

le_type = LabelEncoder().fit(df["case_type"])
le_urg = LabelEncoder().fit(df["urgency"])
le_track = LabelEncoder().fit(df["track"])

X = pd.DataFrame({
    "case_type_enc": le_type.transform(df["case_type"]),
    "urgency_enc": le_urg.transform(df["urgency"]),
    "parties_count": df["parties_count"],
    "filing_gap_days": df["filing_gap_days"],
})
y = le_track.transform(df["track"])

clf = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
clf.fit(X, y)

joblib.dump({
    "model": clf,
    "le_type": le_type,
    "le_urg": le_urg,
    "le_track": le_track,
    "feature_names": list(X.columns),
}, "ml/model.pkl")

print("Model trained and saved to ml/model.pkl")
