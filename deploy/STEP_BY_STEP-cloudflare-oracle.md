# Step By Step Deployment: Cloudflare Pages + Oracle Cloud

This runbook uses:

- `frontend/` on Cloudflare Pages
- `backend/` plus MariaDB on an Oracle Cloud VM

Official references used for this setup:

- Cloudflare Pages getting started:
  https://developers.cloudflare.com/pages/get-started/
- Cloudflare Pages monorepo configuration:
  https://developers.cloudflare.com/pages/configuration/monorepos/
- Cloudflare Pages build configuration:
  https://developers.cloudflare.com/pages/configuration/build-configuration/
- Cloudflare Pages Functions:
  https://developers.cloudflare.com/pages/functions/get-started/
- Cloudflare Pages environment variables and bindings:
  https://developers.cloudflare.com/pages/functions/bindings/
- Oracle Cloud Always Free:
  https://docs.oracle.com/en-us/iaas/Content/GSG/Concepts/alwaysfree.htm
- Oracle Compute instance creation:
  https://docs.oracle.com/iaas/Content/Compute/Tasks/launchinginstance.htm

## 1. Oracle Cloud: create the VM

Create one Ubuntu VM in Oracle Cloud.

Recommended starting point:

- Shape: the best Always Free shape available in your region
- Public IP: enabled
- SSH key: required
- Storage: keep the default boot volume unless you know you need more

You will need:

- VM public IP
- SSH private key on your machine

## 2. Oracle Cloud: open the needed ports

At minimum, allow inbound traffic for:

- `22` for SSH
- `8443` for the Fineract API

Later, if you place Nginx or Caddy in front of the API, you will instead expose:

- `80`
- `443`

## 3. Oracle Cloud: connect to the VM

From your machine:

```bash
ssh ubuntu@<ORACLE_VM_PUBLIC_IP>
```

Use the correct default username for the image you selected if it is not `ubuntu`.

## 4. Oracle Cloud: install prerequisites on the VM

On the VM:

```bash
git clone https://github.com/Chrl3y/MIFOS-X-FULLSTACK.git
cd MIFOS-X-FULLSTACK
chmod +x deploy/oracle-cloud/bootstrap-ubuntu.sh
./deploy/oracle-cloud/bootstrap-ubuntu.sh
```

Then log out and back in so Docker group membership is active.

## 5. Oracle Cloud: build and start the backend

On the VM:

```bash
cd ~/MIFOS-X-FULLSTACK
chmod +x deploy/oracle-cloud/*.sh backend/gradlew
./deploy/oracle-cloud/up.sh
```

This builds the backend image from your local `backend/` source and starts:

- MariaDB
- Fineract

## 6. Oracle Cloud: verify backend health

On the VM:

```bash
docker compose -f deploy/oracle-cloud/docker-compose.backend.yml ps
curl -k https://localhost:8443/fineract-provider/actuator/health
```

From your browser, open:

```text
https://<ORACLE_VM_PUBLIC_IP>:8443/fineract-provider/actuator/health
```

Accept the self-signed certificate for now.

## 7. Cloudflare Pages: create the frontend project

In Cloudflare:

1. Go to Workers & Pages.
2. Create a Pages project.
3. Connect the GitHub repo `Chrl3y/MIFOS-X-FULLSTACK`.
4. Set:
   - Root directory: `frontend`
   - Build command: `npm ci && npm run build:pages`
   - Build output directory: `dist/web-app/browser`

## 8. Cloudflare Pages: set environment variables

Use [vars.example](/C:/Users/charl/CREDIXA/deploy/cloudflare-pages/vars.example) as the template.

At minimum set:

- `FINERACT_API_URL=https://<ORACLE_VM_PUBLIC_IP>:8443`
- `FINERACT_API_URLS=https://<ORACLE_VM_PUBLIC_IP>:8443`
- `FINERACT_API_PROVIDER=/fineract-provider/api`
- `FINERACT_API_VERSION=/v1`
- `FINERACT_PLATFORM_TENANT_IDENTIFIER=default`
- `FINERACT_PLATFORM_TENANTS_IDENTIFIER=default`

Optional values are listed in:

- [Cloudflare Pages README](/C:/Users/charl/CREDIXA/deploy/cloudflare-pages/README.md)

## 9. Cloudflare Pages: deploy and verify

After the first deployment:

1. Open the Pages URL.
2. Open browser developer tools.
3. Confirm `/assets/env.js` returns JavaScript with your configured values.
4. Confirm login requests target:

```text
https://<ORACLE_VM_PUBLIC_IP>:8443/fineract-provider/api/v1
```

## 10. Harden after first success

Do these next:

- Put Nginx or Caddy in front of the Oracle backend
- Replace self-signed TLS with a real certificate
- Point `FINERACT_API_URL` to a proper API domain like `https://api.example.com`
- Restrict Oracle security rules to only the ports you need
- Add backups for MariaDB
