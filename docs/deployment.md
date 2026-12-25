# CareerPilot deployment guide

This repository contains both services. The release branch is `codex/careerpilot-v2-release`. No account or infrastructure is created by the build. Start with a non-public test environment and disposable identities.

## Local setup

Use Docker with Linux containers and Node 22. From the checkout root, in PowerShell, run

```powershell
$env:JWT_SECRET = node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('hex'))"
docker compose up -d --build
Set-Location frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Open http://127.0.0.1:5173/demo for the synthetic sample. Local Vite sends /api to the API on loopback port 8000. Use VITE_DEV_API_BASE_URL only if the local API is elsewhere. Docker Compose creates a named data volume. The temporary signing key lasts for the shell session. A key change signs everyone out. Use a persistent secret manager for a hosted instance. Stop locally with `docker compose down` from the root. Preserve the volume.

## Python service

1. Choose a Linux container host with a durable, writable disk, TLS, outbound SMTP if required, and backups. Verify cost, location and retention before provisioning. Build with context `backend` and its Dockerfile. The non-root process runs as UID 10001. Mount a dedicated, protected disk at /data owned by that UID. Do not use an ephemeral filesystem.
2. Run one replica and one worker. SQLite and process-local rate limits are unsuitable for horizontal scaling. Use the host's PORT or 8000. Check GET /health for HTTP 200. Set a high-entropy JWT_SECRET in the host secret store. Keep OFFLINE_MODE=true and DISABLE_LEGACY_API=1 for the V2 deployment. No AI provider keys are needed for this flow.
3. Set CORS_ORIGINS to the exact allowed frontend HTTPS origin without a trailing slash. Set PUBLIC_APP_URL to the same origin. Use separate origins and databases for preview and production. Keep previews private. Protect the API with request size limits, edge throttles and a trusted reverse proxy configuration. Confirm how the host forwards client IPs. In-memory limits reset on restart.
4. To enable verification and password recovery, set SMTP_HOST, SMTP_FROM, SMTP_USER and SMTP_PASSWORD on the backend only. Use a verified sender that supports implicit TLS on port 465. Unconfigured mail returns an unavailable message. Delivery uses an in-process background task. It is not queued durably. Test receipt, expiry, replacement, replay and session revocation in a controlled mailbox before inviting students.

## Cloudflare Pages

In [Pages build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/) connect the GitHub repo and choose the reviewed branch. Use root directory `frontend`, build command `npm run build`, output directory `dist`, NODE_VERSION=22 and VITE_API_BASE_URL set to the HTTPS backend origin without /api or a trailing slash. Vite exposes VITE variables to clients. Never place secrets in them. Rebuild after changing the API origin. The SPA depends on [Pages routing](https://developers.cloudflare.com/pages/configuration/serving-pages/) for deep links. The static response headers are in frontend/public/_headers. Narrow connect-src to the backend domain once known.

Test direct reloads of /demo, /auth, /profile and /report/<id>. Check the browser makes requests to the intended host and that other origins are denied. Validate two-account separation, download, password recovery, mobile layout and deletion on test data. Check that deployment logs exclude passwords, tokens, request bodies and personal details.

## Storage and rollback

Keep backup files separate from the application and encrypt them with restricted access. The following commands run inside the backend container with a protected backup mount and unique filenames.

```sh
python snapshot.py backup /data/careerpilot.db /backups/pre-release.db
python snapshot.py restore /backups/pre-release.db /data/restore-check.db
```

Restore creates a new database, checks SQLite integrity and clears auth sessions and email links. It expects the V2 schema. Do not promote a failed restore. Review retained records, deletions since backup, ownership and row counts before switching DATABASE_PATH with writes paused. Roll back code by restoring the last compatible image and corresponding Pages build. Never restore a stale copy over recent student changes without reconciliation.

## Release boundary

A test deployment is distinct from permission to collect student data. Before public enrollment, complete review of age and guardian consent, actual contact details, data retention, backup erasure, external resources, operational monitoring and incident response. Browser storage is accessible to JavaScript. The under-18 checkbox is self-attestation. Validate live mail and independent educational accuracy. The app contains five reviewed reference topics and cannot certify fees, current deadlines, individual eligibility or placement outcomes. Refresh entries in backend/pathways.py only after rechecking their official pages. The 90-day freshness guard suppresses stale summaries on new reports. Saved reports remain historical snapshots.
