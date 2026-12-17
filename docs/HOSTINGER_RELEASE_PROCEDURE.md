# Hostinger discovery and controlled release

This checklist is scoped to Standard eSign at `/var/www/standard-esign`, port `3030`, on `standardesignature.com`. It must not restart the VPS or alter SR Books, WhatIsChat, or InviChat. The existing `deploy/deploy-vps.sh` builds in the live application directory, applies the auth migration, then restarts PM2; do not use that script for candidate testing.

## Run targeted read-only discovery

From the project root in Windows PowerShell:

```powershell
Set-Location E:\standardroofs-sign
.\deploy\hostinger-targeted-discovery.ps1
```

The script forces password-only SSH authentication (`PubkeyAuthentication=no`, `PreferredAuthentications=password`) and prompts in the PowerShell console. It never stores or prints the password. SSH host-key verification remains enabled; verify the Hostinger fingerprint against the provider console before accepting a first-time prompt. Its report does not print environment values, database rows, backup file names, or unrelated process/container details. It prints schema compatibility as boolean metadata only. Do not paste private key material or `.env` contents into a chat.

The helper checks the process owning 3030, process-manager entries scoped to the Standard eSign path/name, matching Docker containers and mounts, database engine and expected auth schema, storage paths, backup age/type/size metadata, and deployed Git/package version. A backup is only reported as present; it is not considered verified until an isolated restore succeeds.

## Backup and restore evidence required before release

Before live cutover, the operator must produce current database and document-storage backups and restore both to isolated staging. The staging restore must not use the production database URL or production storage directory. Record checksums and restore timestamps in the owner's secure operations record; do not export customer rows or share customer documents in the discovery report.

For PostgreSQL, use the approved backup destination and credentials loaded from the protected production environment. Example commands:

```bash
umask 077
pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" --file="$BACKUP_DIR/standard-esign-$(date -u +%Y%m%dT%H%M%SZ).dump"
pg_restore --list "$BACKUP_FILE" >/dev/null
sha256sum "$BACKUP_FILE"
```

Do not paste a production URL into an interactive command line or shell history. Set `DATABASE_URL`, `BACKUP_DIR`, and `BACKUP_FILE` privately in the approved operator session; never echo them. Archive listing does not replace a test restore. Restore into a separately provisioned staging database:

```bash
createdb --maintenance-db "$STAGING_ADMIN_URL" "$STAGING_DB_NAME"
pg_restore --no-owner --no-acl --dbname="$STAGING_DATABASE_URL" "$BACKUP_FILE"
```

Use equivalent provider-native snapshot and restore procedures if production is managed externally. Back up persistent document storage independently and verify restored files against recorded checksums without displaying contents.

## Migration compatibility

The candidate auth migration is additive, but it is not cleared for production until discovery confirms the database engine, `User` columns/indexes, reset-challenge table/indexes, and whether `googleSubject` has duplicate non-null values. Review the migration against restored staging. Do not run `prisma db push` against production. Apply the migration to staging, test existing-account sign-in and document access there, and retain a schema rollback plan. If application rollback is needed, leave the additive columns/table in place; do not drop them.

## Isolated candidate and cutover plan

1. Create a timestamped release directory beside the current release, not inside or over `/var/www/standard-esign`.
2. Build the candidate there. Use isolated staging DB/storage. Start it on an unused loopback-only port, not 3030, and verify health, public root, login, signup, OAuth callback configuration, and protected dashboard behavior.
3. Test registration, login, Google linking, reset email/OTP expiry and single use, logout, upload, signing, and verification using synthetic documents and staging accounts.
4. Recheck the live Standard eSign release/process, Nginx site file, database endpoint, storage target, and unrelated product services immediately before any change.
5. Only after explicit owner approval, take verified backups, run the reviewed migration against the confirmed database if required, switch only Standard eSign's release/proxy target, and reload only its Nginx config if routing changes.
6. Keep the previous release, proxy config, and tested restore points. If acceptance fails, switch only Standard eSign back and reload its Nginx config. Preserve additive schema; cleanup requires separate review.

**Do not cut over yet.** Targeted discovery output, verified isolated restore, schema compatibility, staging auth acceptance, and explicit production approval are release gates. This document does not authorize production changes.
