# Differentiated Case Flow Management (DCM) System

**Hackathon Prototype**

This project is a software solution designed to streamline the listing of court cases through Differentiated Case Flow Management (DCM). It addresses the challenge that not all cases require the same amount of judicial resources or time for a fair adjudication.

## Problem Statement
Computerization has often failed to improve the case scheduling process. However, solving administrative bottlenecks through technology can reduce constraints on judges and ensure timely case listings, aiding speedy disposal. 

Our 'Differentiated Case Flow Management' (DCM) system enables courts to prioritize cases automatically. Cases no longer wait in a strictly chronological queue. Instead, they are intelligently routed through appropriate, differentiated pathways (Tracks) so that simpler cases proceed at a faster pace, making the time between case events predictable and efficient.

## Features
- **Intelligent Case Classification**: Uses a Machine Learning (Random Forest) model to automatically analyze case features upon intake and classify them into appropriate tracks (FAST, REGULAR, COMPLEX).
- **Automated Scheduler**: A background worker that automatically assigns hearing dates and judicial slots based on case urgency, track SLAs (Service Level Agreements), and judge workload.
- **Role-Based Workspaces**:
  - **Clerk Workbench**: A modernized intake form featuring a real-time AI classification engine with explainability (showing key decision factors).
  - **Judge Dashboard**: A focused view for judges to manage their docket with the ability to manually override assigned tracks (with audit logging).
  - **Admin Analytics Dashboard**: Real-time interactive charts (built with Recharts) visualizing case pendency, track distribution, and immediate alerts for SLA breaches/bottlenecks.
  - **Public Portal**: Transparent case tracking for citizens using a unique Case Number Register (CNR).

## Technology Stack
- **Backend**: Python 3.13, FastAPI, SQLAlchemy, SQLite (zero-config for demo)
- **Machine Learning**: `scikit-learn` (Random Forest Classifier)
- **Frontend**: React, Vite, Tailwind CSS
- **Data Visualization**: Recharts, Lucide Icons

## How to Run Locally

You will need two separate terminal windows to run the frontend and backend simultaneously.

### 1. Start the Backend (Terminal 1)
```bash
cd backend
python -m venv venv
venv\Scripts\activate      # On Windows
pip install -r requirements.txt

# Train the ML model and seed the database with 150 mock cases
python ml/train_model.py
python seed_data.py

# Start the FastAPI server
uvicorn main:app --reload
```
The backend API and auto-generated docs will run at `http://localhost:8000/docs`.

### 2. Start the Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
The frontend UI will run at `http://localhost:5173`. 

> **Demo Tip**: Use the **"Simulate Role"** dropdown located in the top navigation bar to seamlessly switch between the Judge, Clerk, and Admin views during your live pitch!
// test edit
