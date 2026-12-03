# Integration Hand-off

## Existing Application

- Frontend folder: repository root; vanilla JavaScript and HTML. Teacher entry: `teacher.html`.
- Frontend build: none; static files. Local server: `npm start` (Windows: `npm.cmd start`), port 3000. Existing task `shell: Start CampusPulse` may already be serving it.
- Frontend test: `npm test` (Windows: `npm.cmd test`).
- Backend: existing Node.js HTTP server in `server.js`; build: none; start: `npm start`; port 3000.
- Health route: none. `GET /api/state` is the available state endpoint and returns `{ state, revision }`.

## Routes

- `GET /teacher.html` — teacher dashboard document.
- `GET /app.webmanifest` — install metadata.
- `GET /teacher.webmanifest` — teacher-specific install metadata; opens `teacher.html`.
- `GET /sw.js` — offline app-shell service worker.
- `GET /api/application-options` — application form class options.
- `POST /api/apply` — submit a student application.
- `GET /api/state` — read shared school state.
- `PUT /api/state` — replace/update shared school state.
- `POST /api/teacher-sync` — sync teacher attendance, check-in, events, marks, and lab bookings.

## Data and Integration Scope

- Database: none. State is persisted to `.local-data/school-state.json`; browser state also uses local storage.
- Migrations: none. Do not add seed data or introduce a database; no schema migration is required by the approved plan.
- Connection environment variables: none.
- Frontend API seam/mock files: none; the teacher page currently calls the existing server endpoints directly. Do not replace these with mocks or generate duplicate clients.
- Azure services: none, per approved plan.
- Existing project state is augmentation-only. Verify the three teacher PWA tests and existing routes; do not replace the app structure.

## Integration Results

- Database migrations: Not applicable. The approved project plan specifies no database; shared state continues to persist in `.local-data/school-state.json`. No database or seed data was introduced.
- Backend smoke test: `npm test` passed (5 tests). The teacher page, both manifests, service worker, and all API routes were probed; read routes returned 200 and malformed write requests returned structured 400 responses where applicable.
- Live frontend data: The existing teacher UI already fetches `/api/state` and sends updates to `/api/teacher-sync`; no mock data layer or duplicate client was present.
- End-to-end evidence: Browser-loaded `/teacher.html` fetched `/api/state` with HTTP 200 (revision 2), receiving 16 classes and 21 staff; those records populated the teacher dashboard.