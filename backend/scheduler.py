"""
Standalone scheduler script — replaces the Celery worker for the hackathon
prototype. Run this manually, on a loop, or wire it to the
POST /api/v1/schedule/run endpoint from the Admin dashboard button.

Usage:
    python scheduler.py            # run once
    python scheduler.py --loop     # run every 15 minutes
"""
import sys
import time
import requests

API_URL = "http://localhost:8000/api/v1/schedule/run"


def run_once():
    resp = requests.post(API_URL)
    print(resp.json())


if __name__ == "__main__":
    if "--loop" in sys.argv:
        while True:
            run_once()
            time.sleep(900)  # 15 minutes
    else:
        run_once()
