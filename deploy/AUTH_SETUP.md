# Authentication and environment setup

## Local development

Use `.env.local.example` as a reference. If `.env.local` already exists, keep it and add only missing local keys; do not overwrite existing credentials or `APP_SECRET`. The local URL is `http://localhost:3032`. Configure the OAuth consent screen for the intended audience. Add `http://localhost:3032/api/auth/google/callback` as an authorized redirect URI and `http://localhost:3032` as an authorized JavaScript origin. Restart `npm run dev` after changing environment values.

Google OAuth signs in existing Standard eSign accounts and creates a starter personal workspace for verified new customers. An existing password account must sign in and explicitly link Google from Settings using the matching email. A Google subject cannot be reassigned to another user. New OAuth workspaces receive the same 10 initial document credits as email registration.

## Production on Hostinger

Use `deploy/.env.production.example` as a checklist; do not replace the existing Hostinger environment file or its `APP_SECRET`, database URLs, or storage credentials. Add the dedicated OAuth client values and any missing configuration privately, preserving existing production values. Do not commit a populated environment file or paste credential values into tickets/logs. Production runs on port 3030 behind the existing reverse proxy.

In Google Cloud Console, configure `https://standardesignature.com` as an authorized origin and `https://standardesignature.com/api/auth/google/callback` as an authorized redirect URI. Keep the current Hostinger reverse proxy on port 3030; local development uses port 3032.

Before deploying code, back up the database and apply `deploy/migrations/postgresql/20261215_auth_security.sql` once to the production PostgreSQL database using an approved migration connection. This SQL only adds two user columns, an index, and the reset challenge table. It does not update or delete existing customer records. Verify schema state before applying if a migration was previously run.

Password recovery requires working SMTP values. OTPs expire in 10 minutes, have five verification attempts, and are limited to three requests per email per hour. Reset authorization lasts five minutes, is single-use, and increments the account session version to revoke prior sessions.

Use the isolated release procedure in [HOSTINGER_EXECUTION_2026-12-16.md](../docs/HOSTINGER_EXECUTION_2026-12-16.md) for the current PM2 deployment. The older deployment script is unsuitable for in-place release validation.

Production deployment has not been performed by this task.
