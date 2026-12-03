# Protocol — meeting action tracker

[English](README.md) · [Русский](README-RU.md)

A hackathon demo for reviewing meeting protocols and tracking the resulting tasks. Built with Vue 3, TypeScript, Pinia, Vue Router, and Vite.

**Status:** browser-only demo. Data is stored in `localStorage` per browser and origin. DOCX import simulates document processing; it does not call GigaChat or another AI service. Demo login is not production authentication.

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
