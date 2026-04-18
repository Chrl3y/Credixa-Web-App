# Railway Step By Step

This is the fastest hosted path for this monorepo.

For tracked deployment fixes and follow-up notes, see [deploy/railway/CHANGE_TRACKER.md](C:/Users/charl/CREDIXA/deploy/railway/CHANGE_TRACKER.md).

## 1. Create The Railway Project

1. Open `https://railway.com/new`
2. Choose `Deploy from GitHub repo`
3. Select `Chrl3y/MIFOS-X-FULLSTACK`

## 2. Add The Database Service

1. In the Railway project canvas, click `Create`
2. Choose `Database`
3. Choose `MySQL`
4. Leave the service name as `MySQL`

## 3. Bootstrap The Fineract Databases

Fineract needs two databases:

- `fineract_tenants`
- `fineract_default`

Use the Railway MySQL service's public TCP connection details for this one-time bootstrap.

### Windows Path

1. Open the `MySQL` service in Railway.
2. Open its `Connect` or connection details panel.
3. Copy the external host, port, username, and password.
   Do not use the internal `MYSQLHOST` and `MYSQLPORT` values for this local bootstrap step.
4. Install MySQL Shell on your machine if it is not already installed:

```powershell
winget install Oracle.MySQLShell
```

5. Connect to the Railway MySQL service from PowerShell:

```powershell
mysqlsh --sql --host <PUBLIC_HOST> --port <PUBLIC_PORT> --user <MYSQL_USER> --password
```

6. When prompted, enter the Railway MySQL password.
7. At the `mysql-sql>` prompt, run:

```sql
source C:/Users/charl/CREDIXA/deploy/railway/mysql-bootstrap.sql;
SHOW DATABASES;
```

8. Confirm that both databases appear:

- `fineract_tenants`
- `fineract_default`

9. Exit MySQL Shell:

```sql
\exit
```

If `source ...` gives you trouble on Windows, paste the SQL from [mysql-bootstrap.sql](C:/Users/charl/CREDIXA/deploy/railway/mysql-bootstrap.sql) directly into the prompt instead.

## 4. Add The Backend Service

1. Click `Create`
2. Choose `GitHub Repo`
3. Select the same monorepo
4. Set the root directory to `backend`
5. Name the service `backend`
6. Add the variables from [backend.env.example](C:/Users/charl/CREDIXA/deploy/railway/backend.env.example)
7. Generate a public domain for the backend service

Expected backend health URL:

`https://<backend-domain>/fineract-provider/actuator/health`

Important:

- Opening `https://<backend-domain>/` in the browser will return `404 Not Found`.
- That is expected because Fineract is mounted under `/fineract-provider`, not at the domain root.

## 5. Add The Frontend Service

1. Click `Create`
2. Choose `GitHub Repo`
3. Select the same monorepo
4. Set the root directory to `frontend`
5. Name the service `frontend`
6. Add the variables from [frontend.env.example](C:/Users/charl/CREDIXA/deploy/railway/frontend.env.example)
7. Generate a public domain for the frontend service

Frontend browser entry URL:

`https://<frontend-domain>/#/login`

Visiting `https://<frontend-domain>/` is also fine. The app will load there and route internally.

## 6. Verify The Deployment

Check:

- backend health returns `UP`
- frontend loads without a blank screen
- login page can reach the backend
- browser requests go to `https://<backend-domain>/fineract-provider/api/v1/...`
- backend root `https://<backend-domain>/` returning `404` is expected
- if the frontend has already been opened before a major deploy change, do one hard refresh with `Ctrl+Shift+R`

## 7. First Login

Once the backend is healthy and the frontend is pointing at it, test the default tenant:

- tenant: `default`
- auth mode: Basic auth unless you explicitly enable OAuth/OIDC in backend config

## 8. Troubleshooting 404s

- If the frontend domain returns `200` but the backend root returns `404`, that is normal. Use the frontend domain for the browser UI and the backend domain only for `/fineract-provider/...` API and actuator paths.
- If login requests return `404`, open `https://<frontend-domain>/assets/env.js` and confirm it contains the backend public domain under `fineractApiUrl`.
- If you used a backend service name other than `backend`, update the `${{backend.RAILWAY_PUBLIC_DOMAIN}}` references in the frontend variables to match your Railway service name, or paste the backend public domain directly.
- If a normal browser still shows stale behavior after redeploy but incognito works, hard refresh first. If that does not fix it, clear site data for the frontend domain and reopen it.
- The frontend now uses an Angular service worker, but `assets/env.js` is intentionally excluded from worker caching so Railway runtime variables can still change between deploys.

## Notes

- The backend Docker build is heavier than the frontend build because it compiles the Java multi-module repo.
- Railway is simpler than the Oracle plus Cloudflare split, but the backend and DB will usually push you beyond the purely free path.
