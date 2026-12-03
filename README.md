# ORA EduWatch School Monitoring App

A browser-based school dashboard for managing personnel, students, classrooms, attendance, tests and exams, fees, lab bookings, sports teams, and events. Records are stored locally in the current browser.

## Setup

Install the local web server dependency:

```bash
npm run setup
```

Start CampusPulse:

```bash
npm start
```

Open `http://localhost:3000` in a supported browser. The project opens ORA EduWatch automatically. Choose the browser's **Install app** option (usually in the address bar or browser menu) to add it to your desktop or home screen. The service worker caches the dashboard for offline access after the first visit.

Teachers can open `http://localhost:3000/teacher.html` to view their dashboard, check in for morning attendance, manage scheduled class attendance, view staffroom and classrooms, enter tests and exam marks, and request lab bookings. Teacher check-ins, lesson attendance, marks, and lab bookings sync through the local server and appear in the Main App. The server stores its shared school data in `.local-data/school-state.json` on the computer running it; the Main App initializes this shared record the first time it connects.

Students can open `http://localhost:3000/apply.html` to submit an application for a requested class. New applications appear in the Main App under Applications for staff review. For a same-network demo, use the server computer's local IP with `/apply.html` after starting LAN mode. This demo has no production authentication or encryption; do not expose it to the public internet or collect real student data.

For teacher devices on the same trusted private network, start the server computer with `npm run start:lan`, find its local IP address, then open `http://<server-local-ip>:3000/teacher.html` on teacher devices. Allow Node.js through the computer's private-network firewall if prompted. Keep the server computer running. The default `npm start` binds to localhost only. LAN mode has no authentication or encryption and is for demo use on a trusted network only; do not expose it to the internet or enter real student data.

The sign-in and account screens are for local demonstration only; they do not provide production authentication or protect sensitive school records. Do not enter a real or reused password, and do not store real student data in this demo.

For development, you can open `index.html` directly, but app installation and offline support require localhost or HTTPS.

## GitHub Pages preview

The public preview is published from the `main` branch root at <https://agentsky8-arch.github.io/ora-eduwatch/>. GitHub Pages serves static files only and does not run `server.js`; API-backed class loading, shared data sync, and application submissions are unavailable there. Run the app with `npm start` for the local server-backed demo.

## App files

- `index.html` — launch redirect to the dashboard
- `Ora EduWatch.html` — ORA EduWatch dashboard and application logic
- `teacher.html` — teacher attendance page
- `app.webmanifest` — installable app metadata
- `sw.js` — offline app shell cache
- `icons/app-icon.svg` — app icon
