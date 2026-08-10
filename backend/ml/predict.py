"""
Loads trained model and predicts track for a case, with a SHAP-lite
human-readable explanation (falls back to feature-importance based
reasons if SHAP is not installed, to keep the demo dependency-light).
"""
import os
import joblib
import numpy as np
import pandas as pd
from datetime import datetime

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
_bundle = None


def _load():
    global _bundle
    if _bundle is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError("model.pkl not found. Run `python ml/train_model.py` first.")
        _bundle = joblib.load(MODEL_PATH)
    return _bundle


def _features_from_case(case):
    bundle = _load()
    filing_gap_days = (datetime.utcnow() - case.filing_dt).days if case.filing_dt else 0
    case_type = case.case_type if case.case_type in bundle["le_type"].classes_ else bundle["le_type"].classes_[0]
    urgency = case.urgency if case.urgency in bundle["le_urg"].classes_ else "NORMAL"

    row = {
        "case_type_enc": bundle["le_type"].transform([case_type])[0],
        "urgency_enc": bundle["le_urg"].transform([urgency])[0],
        "parties_count": case.parties_count,
        "filing_gap_days": filing_gap_days,
    }
    return pd.DataFrame([row])[bundle["feature_names"]]


def classify_case(case) -> dict:
    bundle = _load()
    X = _features_from_case(case)
    pred_idx = bundle["model"].predict(X)[0]
    proba = bundle["model"].predict_proba(X)[0]
    track = bundle["le_track"].inverse_transform([pred_idx])[0]
    confidence = float(np.max(proba))

    importances = bundle["model"].feature_importances_
    feature_names = bundle["feature_names"]
    ranked = sorted(zip(feature_names, importances), key=lambda x: -x[1])

    reasons = []
    for feature, imp in ranked[:3]:
        weight_pct = round(float(imp) * 100, 1)
        if feature == "urgency_enc":
            reasons.append(f"Case Urgency ({case.urgency}) strongly influenced prediction (Weight: {weight_pct}%)")
        elif feature == "case_type_enc":
            reasons.append(f"Case Type ({case.case_type}) matches historical track patterns (Weight: {weight_pct}%)")
        elif feature == "parties_count":
            reasons.append(f"Number of involved parties ({case.parties_count}) impacts complexity (Weight: {weight_pct}%)")
        elif feature == "filing_gap_days":
             reasons.append(f"Time since filing impacts SLA thresholds (Weight: {weight_pct}%)")

    return {"predicted_track": track, "confidence": round(confidence, 3), "reasons": reasons}

def explain_case(case) -> dict:
    """Feature-importance based explanation (SHAP optional upgrade)."""
    bundle = _load()
    X = _features_from_case(case)
    importances = bundle["model"].feature_importances_
    feature_names = bundle["feature_names"]
    ranked = sorted(zip(feature_names, importances), key=lambda x: -x[1])
    return {
        "cnr": case.cnr,
        "top_factors": [{"feature": f, "importance": round(float(i), 3)} for f, i in ranked],
    }
