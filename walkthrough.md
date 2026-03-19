# Manpower Dashboard — Implementation Walkthrough

## What Was Built

### Backend (`e:\subros\subros\server\`)

| File | Purpose |
|---|---|
| [index.js](file:///e:/subros/subros/server/index.js) | Express entry point, CORS, mounts all routes |
| [db.js](file:///e:/subros/subros/server/db.js) | MSSQL singleton connection pool |
| [.env](file:///e:/subros/subros/server/.env) | DB credentials (fill in before starting) |
| [package.json](file:///e:/subros/subros/package.json) | CJS manifest — express, mssql, cors, dotenv |
| [data/manpower_requirements.json](file:///e:/subros/subros/server/data/manpower_requirements.json) | JSON storage for manpower requirements |
| [routes/employees.js](file:///e:/subros/subros/server/routes/employees.js) | `GET /api/employees` — filtered employee count |
| [routes/filters.js](file:///e:/subros/subros/server/routes/filters.js) | `GET /api/filters/divisions` — merged sections |
| [routes/manpower.js](file:///e:/subros/subros/server/routes/manpower.js) | `GET/POST /api/manpower` — JSON CRUD |
| [routes/analytics.js](file:///e:/subros/subros/server/routes/analytics.js) | 4 analytics endpoints (tie-vs-actual, skill-level, absenteeism, attrition) |

### Frontend changes

| File | Change |
|---|---|
| [vite.config.js](file:///e:/subros/subros/vite.config.js) | Added `/api` proxy → `localhost:5000` |
| [src/services/api.js](file:///e:/subros/subros/src/services/api.js) | New — all 8 API functions |
| [Header.jsx](file:///e:/subros/subros/src/components/layout/Header.jsx) | Dynamic departments, live section dropdown, employee count badge |
| [TieVsActualChart.jsx](file:///e:/subros/subros/src/components/dashboard/TieVsActualChart.jsx) | Live data from API, loading/error states, removed OT/TIE Plan |
| [SkillAvailabilityChart.jsx](file:///e:/subros/subros/src/components/dashboard/SkillAvailabilityChart.jsx) | Live data, switched to BarChart for better comparison |
| [AbsenteeismChart.jsx](file:///e:/subros/subros/src/components/dashboard/AbsenteeismChart.jsx) | Live absenteeism % from DB |
| [AttritionChart.jsx](file:///e:/subros/subros/src/components/dashboard/AttritionChart.jsx) | Live monthly attrition from `EmployeeMasterDemo` |
| [SetRequirementModal.jsx](file:///e:/subros/subros/src/components/dashboard/SetRequirementModal.jsx) | POST to API, pre-fills existing data, spinner + feedback |

---

## ⚠️ Required Setup Before Starting

### Step 1 — Fill in [.env](file:///e:/subros/subros/server/.env)
Open [e:\subros\subros\server\.env](file:///e:/subros/subros/server/.env) and set your real credentials:

```env
DB_SERVER=YOUR_SERVER_NAME_OR_IP
DB_PORT=1433
DB_NAME=DB_Manpower
DB_USER=YOUR_DB_USERNAME
DB_PASSWORD=YOUR_DB_PASSWORD
PORT=5000
```

### Step 2 — Confirm column names in [analytics.js](file:///e:/subros/subros/server/routes/analytics.js)

The analytics route makes assumptions about column names. Please verify:

| Assumption | Used In | Verify |
|---|---|---|
| `AttendanceDate` | date filtering | is this the attendance date column? |
| `EmployeeCode` | count distinct | is this the employee ID column? |
| `DirectIndirect` | filter `='Direct'` | correct column name? |
| `Skill_Level` | skill grouping | could be `Grade`, `skill_level`, etc. |
| `Status = 'P'` OR `Attendance_Status = 'Present'` | present employees | which column/value marks present? |
| `Status = 'A'` OR `Attendance_Status = 'Absent'` | absent employees | which column/value marks absent? |
| `ExitDate` | attrition | correct column in `EmployeeMasterDemo`? |

Update [server/routes/analytics.js](file:///e:/subros/subros/server/routes/analytics.js) to match your actual column names.

---

## How to Start Both Servers

**Terminal 1 — Backend:**
```bash
cd e:\subros\subros\server
node index.js
# → [Server] Manpower Dashboard API running on http://localhost:5000
```

**Terminal 2 — Frontend (already running with `npm run dev`):**
The Vite dev server (port 5173) now proxies `/api/*` → `localhost:5000`.

---

## API Reference

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/employees?department=&section=&startDate=&endDate=` | Active employee count |
| `GET` | `/api/filters/divisions?department=HVAC` | Unique sections for dept |
| `GET` | `/api/manpower?department=&section=&month=` | Read requirements |
| `POST` | `/api/manpower` | Save/update requirement |
| `GET` | `/api/analytics/tie-vs-actual` | Daily actual vs required |
| `GET` | `/api/analytics/skill-level` | Skill L1-L4 actual vs required |
| `GET` | `/api/analytics/absenteeism` | Daily absent % |
| `GET` | `/api/analytics/attrition` | Monthly attrition from ExitDate |

---

## Quick Verification Commands

```bash
# Health
curl http://localhost:5000/api/health

# Employee count
curl "http://localhost:5000/api/employees"

# Divisions for HVAC
curl "http://localhost:5000/api/filters/divisions?department=HVAC"

# Analytics
curl "http://localhost:5000/api/analytics/attrition?department=HVAC"
```
