# Deployment Starter

This folder contains both the local Docker Compose path and the hosted Railway path for the monorepo.

## Recommended Hosted Path

Use Railway first if your priority is simpler setup:

- [railway/README.md](C:/Users/charl/CREDIXA/deploy/railway/README.md)
- [STEP_BY_STEP-railway.md](C:/Users/charl/CREDIXA/deploy/STEP_BY_STEP-railway.md)

## Local Docker Compose Path

The local compose stack:

- starts MariaDB using the backend's existing initialization files
- starts Fineract on `https://localhost:8443/fineract-provider`
- builds and serves the Angular frontend on `http://localhost:4200`

### Notes

- The backend container uses `FINERACT_IMAGE`, which defaults to `fineract-custom:latest`.
- The recommended local path is to build the backend image from `backend/` with the provided PowerShell helper before starting compose.
- The backend uses TLS by default, so browsers will require you to accept the self-signed certificate when running locally.
- If you want to use a published image instead, set `FINERACT_IMAGE` in `.env` to something like `apache/fineract:latest`.

### Usage

```powershell
cd deploy
Copy-Item .env.example .env
.\up.ps1
```

### Helper Scripts

- `build-backend-image.ps1`: builds `fineract-custom:latest` from the local backend fork using `:custom:docker:jibDockerBuild`
- `up.ps1`: builds the backend image, then runs `docker compose up --build`
