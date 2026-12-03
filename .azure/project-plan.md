# Project Plan

**Status**: Integrated
**Created**: 2026-10-21
**Mode**: AUGMENT

---

## 1. Project Overview

**Goal**: Extend the existing ORA EduWatch teacher experience into an installable, mobile-responsive PWA while preserving its dashboard, schedule, attendance, classroom rosters, staff availability, tests and marks, lab bookings, and school events. The project is designed so that every module is independently testable.

**App Type**: Static + API

**API Login**: No

**Mode**: AUGMENT

**Deployment Plan**: No deployment plan found

## 2. Frontend — Teacher PWA

| Component | Technology |
|-----------|-----------|
| **Language** | JavaScript |
| **Framework** | Keep the existing vanilla JavaScript UI |
| **Package Manager** | npm |
| **Test Runner** | Node.js built-in test runner |
| **Mocking Library** | Node.js built-in test mocks |
| **Test Command** | npm test |

## 3. Services Required

| Azure Service | Role in App | Environment Variable | Default Value (Local) | Classification |
|---------------|------------|---------------------|----------------------|----------------|
| None | The existing app runs as a static PWA and retains its current local/shared-state behavior; no new Azure resource is required by the confirmed requirements. | — | — | — |

## 4. Prerequisites

### Run

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Node.js | frontend | ✅ | 24.20.0 |
| npm | frontend | ✅ | 11.19.0 |

### Debug

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Microsoft Edge | frontend | ✅ | Detected at standard installation path |

## 5. Design System & UI

**Component Library**: Pico.css
**Style Direction**: Preserve ORA EduWatch's school-operations identity while making teacher workflows quick to scan and operate on a phone. Use compact, high-contrast information groups, clear status colors, and touch-sized actions without changing the familiar navigation model.
**Typography**: Segoe UI Variable, Segoe UI, sans-serif

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#176B5B` | Teacher navigation, selected states, and primary actions |
| `accent` | `#E6A23C` | Upcoming schedule markers and attention cues |
| `surface` | `#F4F7F5` | Main teacher workspace background |
| `text` | `#202B29` | Dashboard labels, lesson details, and roster names |
| `muted` | `#64716E` | Secondary schedule details and timestamps |
| `border` | `#D8E1DD` | Separation between schedule and classroom records |

### Pages

| Page | Route | Purpose | Layout |
|------|-------|---------|--------|
| Teacher Dashboard | `/teacher.html` | Give teachers a mobile-first view of today's schedule, attendance, staff availability, and school activity. | `header, nav, main, grid, card-list, actions` |

### Sample Content

Teacher Dashboard — today's classes and tasks:
| Time | Class | Room | Status |
|------|-------|------|--------|
| 08:30 | Grade 8 Mathematics | Room 204 | In progress |
| 10:15 | Grade 7 Mathematics | Room 108 | Next |
| 13:00 | Grade 9 Mathematics | Room 204 | Upcoming |

Teacher Dashboard — school activity:
| Item | Detail | Status |
|------|--------|--------|
| Grade 8 attendance | 26 students expected | 24 present |
| Science lab booking | Lab 2, 11:30 | Confirmed |
| Staff room | 4 colleagues available | Updated 08:10 |

## 6. Project Structure

```text
school-monitoring-app/
├── .azure/
│   └── project-plan.md
├── teacher.html              # Teacher dashboard and mobile navigation
├── styles.css                # Responsive layout and shared visual styles
├── script.js                 # Teacher interactions and existing data access
├── app.webmanifest           # Installable PWA metadata
├── sw.js                     # Offline shell caching and update handling
├── icons/                    # PWA install icons
└── tests/                    # Focused tests for teacher workflows and PWA behavior
```

## 7. Route Definitions

| # | Method | Path | Description | Request Body | Response Body | Status Codes |
|---|--------|------|-------------|--------------|---------------|--------------|
| 1 | GET | `/teacher.html` | Serve the teacher dashboard PWA entry page. | — | HTML document | 200, 404 |
| 2 | GET | `/app.webmanifest` | Provide install metadata for the school dashboard PWA. | — | Web app manifest | 200, 404 |
| 3 | GET | `/sw.js` | Serve the service worker for offline app-shell behavior. | — | JavaScript | 200, 404 |
| 4 | GET | `/teacher.webmanifest` | Provide install metadata that opens the teacher dashboard PWA. | — | Web app manifest | 200, 404 |

## 8. Next Steps

1. Run **azure-project-scaffold** to execute this plan
2. Run **azure-project-integrate** to wire the frontend to live data, smoke-test the backend, and create the migrations
3. Run **azure-debug-plan** → **azure-debug-generate** for Docker emulators and VS Code debugging
4. Run the **azure-deploy** agent when ready; it uses **azure-app-onboard** for architecture, cost estimation, IaC generation, provisioning, and health verification