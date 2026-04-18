# Demo Data Seeding

This repository now includes a repeatable demo-data seeder for local Credixa testing.

## What It Creates

- A demo branch office: `Credixa Demo Branch`
- Lookup/code values used by client and product forms:
  - `Gender`
  - `ClientType`
  - `ClientClassification`
  - `Constitution`
  - `Main Business Line`
  - `LoanPurpose`
- Demo clients:
  - two individual clients
  - one entity/business client
- Demo product records:
  - loan products
  - savings product
  - fixed deposit product
  - recurring deposit product
  - share product

The seeder is idempotent:

- existing offices are reused
- existing codes are reused
- missing code values are added
- clients are checked by `externalId`
- products are checked by `name`

## Default Command

```powershell
npm run demo:seed
```

## Default Credentials

The seeder defaults to:

- Base URL: `http://localhost:8080/fineract-provider/api/v1`
- Tenant: `default`
- Username: `mifos`
- Password: `password`

## Override Settings

```powershell
$env:FINERACT_BASE_URL = "http://localhost:8080/fineract-provider/api/v1"
$env:FINERACT_TENANT = "default"
$env:FINERACT_USERNAME = "mifos"
$env:FINERACT_PASSWORD = "password"
npm run demo:seed
```

You can also point to a different dataset file:

```powershell
node backend/scripts/seed-demo-data.mjs --dataset backend/scripts/demo-seed-data.json
```

## Important Note

The seeder talks to a live Fineract backend through the REST API. If the backend is not running, the command will stop with a connection error and no changes will be made.
