# CREDIXA Platform Monorepo

This repository combines the main application surfaces into a single checkout:

- `frontend/` contains the Angular web app.
- `backend/` contains the Fineract backend source.
- `docs/api/` contains API documentation snapshots and refresh helpers.
- `mcp/` contains the MCP server, MCP-specific docs, bundle notes, and local MCP runtime assets.
- `deploy/` contains root deployment assets for running the stack together.

## Repository Layout

```text
.
|-- frontend/
|-- backend/
|-- docs/
|   `-- api/
|-- mcp/
`-- deploy/
```

## Working With The Repo

Frontend commands:

```powershell
cd frontend
npm ci
npm run build
```

Convenience commands from the repo root:

```powershell
npm install
npm run frontend:ci
npm run frontend:build:prod
npm run docs:api:fetch
npm run backend:image:build
npm run deploy:up
```

Backend commands continue to run from `backend/` using the Gradle and Docker instructions already included there.

## Deployment

The deployment starter files live under `deploy/`.

- Preferred hosted path:
  - `deploy/railway/README.md`
  - `deploy/STEP_BY_STEP-railway.md`
- `deploy/docker-compose.yml`
- `deploy/README.md`
- `deploy/.env.example`
- `deploy/build-backend-image.ps1`
- `deploy/up.ps1`
- `deploy/cloudflare-pages/README.md`
- `deploy/oracle-cloud/README.md`

## API Documentation

The API documentation area lives under `docs/api/`.

- `docs/api/README.md`
- `docs/api/apiLive.htm`

## Licensing

This repo now contains multiple upstream codebases. Frontend and backend licensing files remain with their respective code under `frontend/` and `backend/`.
