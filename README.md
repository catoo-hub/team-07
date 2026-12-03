# Protocol — meeting action tracker

[English](README.md) · [Русский](README-RU.md)

A hackathon demo for reviewing meeting protocols and tracking the resulting tasks. Built with Vue 3, TypeScript, Pinia, Vue Router, and Vite.

**Status:** browser-only demo. Data is stored in `localStorage` per browser and origin. DOCX import simulates document processing; it does not call GigaChat or another AI service. Demo login is not production authentication.

## Demo walkthrough

![Manager dashboard with the bundled demo dataset](docs/media/dashboard-demo.png)

Captured from the running local app on 3 December 2026. Names, tasks, dates, and metrics come from the bundled demo dataset; they are not customer data or measured business results. The interface is currently in Russian.

After [local setup](#local-development), sign in with the manager fixture listed below:

1. Open **Обзор** (Overview) to inspect overdue tasks and items awaiting acceptance.
2. Open **Реестр задач** (Task register), filter the list, and inspect a task's result and history.
3. Open **Протоколы** (Protocols) to inspect the import/review flow. Document processing is simulated.
4. Sign out and use the employee fixture to compare the available routes. **Сбросить демо** (Reset demo) restores this browser's fixture data and removes local edits.

## Contribution and code guide

Nikita Vakhrushev's stated contribution covers requirements, interface design, architecture, implementation review, and security/operations decisions, using AI-assisted development. This is a team hackathon project; individual source files are not presented as exclusively his work.

| Area | Source | Design decision to examine |
| --- | --- | --- |
| Role-specific navigation | [Router](frontend/src/router/index.ts), [auth store](frontend/src/stores/auth.ts) | Manager/employee views and session state. Client-side route guards are not a production authorization boundary. |
| Data and demo behavior | [Demo adapter](frontend/src/api/demo.ts), [HTTP client](frontend/src/api/client.ts) | Local persistence and the separate API-backed mode; the backend is absent. |
| Task workflow | [Task detail](frontend/src/views/TaskDetailView.vue), [task components](frontend/src/components/tasks) | Result submission, deadlines, filters, and reusable UI. |

The demo makes the frontend reviewable without an AI account or backend. Production authentication, authorization, document parsing, and shared persistence remain separate work.

## Features

- Manager and employee views, task lists, filters, deadlines, and task results.
- Meeting import and review screens, employee directory, and analytics.
- Persistent local demo data and an explicit reset action. Clearing browser data also removes changes.

## Local development

Use Node.js 22 (the Docker build uses Node 22) and npm:

```sh
git clone https://github.com/catoo-hub/team-07.git
cd team-07/frontend
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:5173. `VITE_API_MODE=demo` is required for the included local dataset. Without it, the frontend calls `/api/v1`; a backend is not included in this repository. `VITE_API_PROXY` optionally sets the development proxy target and defaults to `http://127.0.0.1:8001`.

```sh
npm run typecheck
npm run build
npm run preview
```

Run these commands from `frontend/`. The demo setting must also be present when building.

## Docker

From the repository root:

```sh
docker build -t team-07-demo .
docker run --rm -p 8080:8080 team-07-demo
```

Open http://localhost:8080. Docker enables demo mode at build time. Nginx serves the compiled app and exposes `/healthz`; the container port defaults to `8080` and can be set with `PORT`. See [deployment notes](DEPLOY.md).

| Demo role | Email | Password |
| --- | --- | --- |
| Manager | `manager@demo.ru` | `demo` |
| Employee | `volkova@demo.ru` | `demo` |

These are public fixture accounts, not real credentials.

## Structure

- `frontend/src/views` and `components`: application screens and UI.
- `frontend/src/api`: demo data operations and the separate HTTP adapter.
- `frontend/src/stores`: authentication state; `router`: navigation.
- `docker/nginx.conf.template` and `Dockerfile`: static hosting configuration.
