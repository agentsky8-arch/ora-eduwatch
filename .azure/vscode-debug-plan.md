# Azure Debug Plan

> This plan is the source of truth for generating the
> VS Code debug setup in this workspace.
>
> **Status:** Executing
> **Execution Mode:** Guided
> **Created:** 2026-10-21T00:00:00Z
> **Last Updated:** 2026-10-21
>
> <!-- Guided Mode (default) - hand-holds the user through review and approval before generating. -->
> <!-- Auto Mode (aka YOLO mode) — skips approval gates and runs generation unattended. -->

---

## Prerequisites

| Tool / Extension | Category | Service(s) | Installed | Version |
|------------------|----------|------------|-----------|---------|
| Node.js | Runtime | app | ✅ | 24.20.0 |
| npm | Package manager | app | ✅ | 11.19.0 |
| Microsoft Edge | Browser | app | ✅ | Detected at standard installation path |

---

## Debug Configurations

Each checked row below produces a VS Code debug configuration in the `.vscode/launch.json`.

| Generate | Debug Config Name | Service Label | Service Root | Project Type | Runtime | Version | Azure Dependencies |
|----------|--------------------|---------------|--------------|--------------|---------|---------|---------------------|
| [x] | CampusPulse (debug) | CampusPulse | . | app-service | node-js | 24.20.0 | — |

<details>
<summary>ℹ️ Project Type Descriptions</summary>

| Project Type | Description |
|-------------|-------------|
| app-service | HTTP server application serving the school dashboard, teacher app, student application portal, and local API. |

</details>

> ⚠️ **Existing configuration to review:** `.vscode/launch.json` currently contains Chrome launch entries targeting port 8080, while `npm start` serves the app on port 3000. Preserve and merge the existing configurations when generating; do not overwrite them. The existing `Start CampusPulse` task already runs `npm start`.

---

## Orchestrator

| Orchestrator | Container Runtime | Compose Command | Description |
|-------------|-------------------|-----------------|-------------|
| Not required | — | — | No Azure service dependencies or local emulator containers were detected. |

---

## Emulators

No Azure service dependencies were detected; no emulators are required.

---

## Architecture Diagram

The Node.js service serves the browser applications and their HTTP API, persisting shared school state as a local JSON file.

```mermaid
graph LR
    APP["CampusPulse<br/>Node.js :3000"] -->|"HTTP"| EDGE["Microsoft Edge"]
    APP -->|"local file"| DATA[".local-data/school-state.json"]
```

---

## API Test Collections

| Generate | Service | Description |
|----------|---------|-------------|
| [x] | CampusPulse | <details><summary>HTTP Endpoints (9)</summary><br>GET /api/application-options<br>POST /api/apply<br>GET /api/state<br>PUT /api/state<br>POST /api/teacher-sync<br>GET /teacher.html<br>GET /app.webmanifest<br>GET /sw.js<br>GET /teacher.webmanifest</details> |

---

## Convenience Scripts

No additional convenience scripts are needed; `npm start` and `npm test` are already defined in `package.json`.
