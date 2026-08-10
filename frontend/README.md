# DCM Frontend — Hackathon Prototype

React + Vite + Tailwind, matching the 4 role-based views from the architecture diagram.

## Setup

```bash
npm install
npm run dev
```

Runs on `http://localhost:5173`. The Vite dev server proxies `/api/*` requests to
the backend at `http://localhost:8000` (configured in `vite.config.js`) — make sure
the backend is running first.

## Pages

- `/judge` — Judge Dashboard: case docket, timeline, track override + audit log
- `/clerk` — Clerk Workbench: intake form, auto-classification with reasons
- `/public` — Public Portal: CNR lookup, case status, order history
- `/admin` — Admin Dashboard: pendency, track distribution, SLA breaches, judge load, manual scheduler trigger

## Notes

- No auth guard wired in yet (RBAC routes are stubbed as plain routes) — add
  `ProtectedRoute` + `AuthContext` if there's time before the demo.
- `SLABadge` color codes: green = FAST, yellow = REGULAR, red = COMPLEX.
- "Run Scheduler Now" button on Admin Dashboard calls `POST /api/v1/schedule/run`,
  simulating the Celery scheduler worker in real time for the demo.
