# Urgent Hostinger release

## Prepare client tools

Run in Windows PowerShell.

```powershell
Set-Location E:\standardroofs-sign
.\deploy\prepare-hostinger-release.ps1
```

SSH prompts for the password privately and retains host-key verification. The helper extracts PostgreSQL 18 client packages without installing them. If unavailable, it uses the PostgreSQL 18 image with client executables as entrypoints. No PostgreSQL server is started or upgraded. The helper preserves existing Docker volumes and uses temporary memory mounts for image volume paths. It creates private Standard eSign directories.

## Back up and stage

Confirm the PostgreSQL database is dedicated to Standard eSign. A full dump of a shared database could include unrelated applications. If it is shared or uncertain, coordinate a scoped backup with the DBA before proceeding.

After confirming the database scope, run

```powershell
.\deploy\prepare-hostinger-release.ps1 -PrepareStage -ConfirmDedicatedDatabase
```

This uploads the checksum-pinned source archive and helper, takes private database, storage, application and configuration backups, restores into a new database and storage directory, applies the additive migration in staging, builds and starts a loopback-only PM2 candidate. Synthetic registration, login, signing and PDF checks run against the isolated copy. It checks restored document references and hashes. The copied credentials are scrubbed before the candidate starts. The stage does not send real email or use Google OAuth.

The script stops on failure. Existing partial directories are preserved. Review private logs on the VPS with the operator before retrying. Do not share logs, environment files, database dumps or customer data. The release state file contains paths only.

Review the candidate through a private tunnel in another PowerShell window.

```powershell
ssh -o StrictHostKeyChecking=ask -o PubkeyAuthentication=no -o PreferredAuthentications=password -N -L 127.0.0.1:3038:127.0.0.1:3038 root@200.97.178.87
```

Open http://127.0.0.1:3038. Review the stage and verify the existing customer schema, synthetic workflow and signing links. Use authorized test accounts to verify Google and SMTP locally. Confirm production Google and SMTP configuration privately. The stage deliberately disables external integrations.

## Administrator incident

Rotate or disable the exposed administrator through the existing secure recovery mechanism immediately, and revoke affected sessions. Verify another authorized administrator has access. Review administrator activity privately. The targeted rotation helper requires proof that the deployed application enforces sessionVersion and that alternate access works. The old application may lack that mechanism. In that case use its supported recovery controls and coordinate session containment with the operator.

## Cutover and rollback

Request explicit owner approval after the backup, restore, staging, authentication and security checks pass. Verify the previous application tolerates the additive migration and that the backup is current. Only after approval run

```powershell
.\deploy\invoke-hostinger-release.ps1 -Action Cutover -ApproveProductionCutover -ConfirmStageAccepted -ConfirmBackupCurrent -ConfirmAuthenticationAccepted
```

The cutover validates the current Standard eSignature loopback upstream, applies the additive migration, starts a new PM2 process on loopback port 3040 and validates and reloads only the Nginx configuration for Standard eSign. The previous process and Nginx config remain available for rollback. Check the public homepage, HTTPS, login, registration, dashboard, existing signing links, Google consent, SMTP recovery and health. Verify PM2 boot persistence with the operator.

If acceptance fails and rollback is approved

```powershell
.\deploy\invoke-hostinger-release.ps1 -Action Rollback -ApproveProxyRollback
```

Rollback restores the original upstream. It preserves the additive schema and all customer writes. No database restore or global PM2 restart is performed.
