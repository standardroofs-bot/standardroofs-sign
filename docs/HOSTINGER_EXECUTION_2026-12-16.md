# Hostinger release execution

This procedure targets Standard eSign only. The original application directory, PM2 process and storage remain in place. No production operation has been executed by this workspace.

## Read-only discovery

Run from Windows PowerShell. Verify any new SSH host fingerprint with Hostinger before accepting it. Enter passwords only at the SSH prompt.

```powershell
Set-Location E:\standardroofs-sign
.\deploy\hostinger-postgres-discovery.ps1
```

The output reports connectivity categories and schema metadata. A non-loopback listener is not proof of public reachability. Check the Hostinger firewall and external reachability separately. The helper never prints connection strings or row data.

## Backup and isolated staging

These steps create private backups, a new database, a new storage copy and a loopback-only PM2 process on the VPS. Obtain authorization for those operations first. Confirm that the configured PostgreSQL database is dedicated to Standard eSign before using the backup command. The full database dump may contain unrelated data if it is shared. For a shared database, stop here and arrange a schema-scoped backup with the DBA.

The backup and restored stage contain customer data. Keep them root-only, apply the organization's retention policy and use a trusted administrator tunnel for review. Staging disables Google and outbound integration credentials and replaces cloned account passwords. Existing customer passwords cannot be tested in the scrubbed stage. Do not send signing invitations from it.

```powershell
Set-Location E:\standardroofs-sign
$sshOptions = @('-o','StrictHostKeyChecking=ask','-o','PubkeyAuthentication=no','-o','PreferredAuthentications=password')
$server = 'root@200.97.178.87'
$opsDir = '/root/standard-esign-ops-20261216T065030247Z'
$archive = 'standard-esign-20261216T065030247Z.tar.gz'
$sha = '5a13709456207b437d80d3a068949b7c6c9762091eb6a9b59d4c88f7ecea9356'
if ((Get-FileHash -LiteralPath ".\artifacts\release-packages\$archive" -Algorithm SHA256).Hash.ToLowerInvariant() -ne $sha) { throw 'Archive checksum mismatch' }
ssh @sshOptions $server "umask 077; mkdir -m 700 $opsDir"
if ($LASTEXITCODE -ne 0) { throw 'Private operations directory creation failed or already exists' }
scp @sshOptions .\deploy\hostinger-release-ops.cjs "${server}:$opsDir/hostinger-release-ops.cjs"
if ($LASTEXITCODE -ne 0) { throw 'Helper upload failed' }
scp @sshOptions ".\artifacts\release-packages\$archive" "${server}:$opsDir/$archive"
if ($LASTEXITCODE -ne 0) { throw 'Archive upload failed' }
$ops = "$opsDir/hostinger-release-ops.cjs"
$backupOutput = ssh @sshOptions $server "node $ops backup --confirm-dedicated-database"
if ($LASTEXITCODE -ne 0) { throw 'Backup failed. Preserve the private partial backup for review.' }
$backupOutput
$backup = [regex]::Match(($backupOutput -join "`n"), '/var/backups/standard-esign/[0-9TZ]+').Value
if (-not $backup) { throw 'Backup path unavailable' }
ssh @sshOptions $server "node $ops prepare --backup $backup --archive $opsDir/$archive --sha256 $sha --approve-isolated-staging"
if ($LASTEXITCODE -ne 0) { throw 'Staging failed. Review the private operation logs on the VPS.' }
```

The backup command checks the PostgreSQL archive listing and checksums. Preparation restores the database and storage into isolated locations, applies the additive migration there, builds the source, checks Prisma models and exercises synthetic signup, login and dashboard access. The stage is not a substitute for a real Google consent or SMTP delivery test. It requires PostgreSQL client tools, database creation rights, Node, npm, PM2, tar, curl and available ports 3038 and 3039. The tool stops on failed checks. It leaves private staging resources for review.

For a private browser review, open another PowerShell window and keep the SSH tunnel running.

```powershell
ssh -o StrictHostKeyChecking=ask -o PubkeyAuthentication=no -o PreferredAuthentications=password -N -L 127.0.0.1:3038:127.0.0.1:3038 root@200.97.178.87
```

Open http://127.0.0.1:3038. Review the homepage, login, registration and synthetic signing flow. Inspect the stage verification marker and private logs on the VPS if needed. The stage uses HTTPS-only cookies in production mode, so browser behavior on loopback must be checked. OAuth is intentionally unavailable on the stage.

## Administrator exposure

Treat the published default as compromised. Immediately use the deployed application's supported secure administrator recovery process to rotate or disable the affected account. Confirm another authorized administrator can access the system, revoke affected sessions using the deployed mechanism, and review security and administrator activity logs privately. Remove the credential panel and hardcoded defaults in the deployed interface through an approved release. The new candidate removes the public panel and seed defaults.

The targeted helper is available only when the deployed application already enforces the User.sessionVersion column and a second administrator has been verified. The helper checks the column, but cannot establish enforcement by old code. Do not attest to enforcement without testing it. It prompts privately for the account and new password through an SSH terminal.

```powershell
ssh -t -o StrictHostKeyChecking=ask -o PubkeyAuthentication=no -o PreferredAuthentications=password root@200.97.178.87 "node $ops rotate-admin --backup $backup --approve-admin-rotation --confirm-session-version-enforced --confirm-alternate-admin-access"
```

This is a production write requiring separate owner authorization. If the old release lacks session-version enforcement, this helper cannot revoke its sessions. Use the existing supported recovery controls and arrange targeted containment and session invalidation with the operator. Do not rotate the global application secret without assessing all affected sessions.

## Approved cutover

Obtain explicit owner approval after staging acceptance, a current backup and production configuration review. Confirm the previous application can tolerate the additive migration. Verify real Google registration, explicit account linking and SMTP delivery using authorized test accounts in the local environment first. Production callback behavior still requires a post-cutover check. The cutover applies the additive SQL to the existing database, starts the new process on loopback port 3039, probes it and changes the single Standard eSign Nginx upstream. The old PM2 process on 3030 remains running. Nginx is validated before a graceful reload. No VPS restart or volume deletion is performed.

```powershell
ssh @sshOptions $server "node $ops cutover --backup $backup --approve-production-cutover --confirm-stage-accepted --confirm-backup-current --confirm-authentication-accepted"
if ($LASTEXITCODE -ne 0) { throw 'Cutover stopped. Check the private release state before retrying.' }
```

After cutover, verify the public root, login, signup, existing authorized test account, Google consent and linking, OTP delivery and reset, existing signing links, documents and subscriptions. Check the new login page for credential exposure. Keep credentials and OTPs in the browser. Confirm the old administrator session is rejected after targeted rotation. If acceptance fails, use the rollback below.

## Approved proxy rollback

```powershell
ssh @sshOptions $server "node $ops rollback --backup $backup --approve-proxy-rollback"
if ($LASTEXITCODE -ne 0) { throw 'Rollback stopped. Review the Nginx configuration privately.' }
```

Rollback restores the saved Standard eSign upstream to 3030 and reloads Nginx after validation. It leaves the additive schema, current data and both PM2 processes intact. It refuses to overwrite a changed Nginx file. No automatic database restore is performed because that could discard new customer activity. Stop only the specifically identified new processes after verifying rollback and obtaining authorization. Remove isolated resources later under the retention policy.

A failed cutover may leave the additive migration or a new process in place. Review the private state before retrying. Never run a global PM2 restart or delete Docker volumes. If a full database recovery becomes necessary, coordinate a separate recovery decision and preserve post-backup writes.

Check PM2 boot persistence for the new named process with the operator after cutover. The helper deliberately does not run a global PM2 save because other applications share the process manager.

## Authentication configuration

The dedicated production OAuth values must be available to the Standard eSign process as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Set `NEXT_PUBLIC_APP_URL` to `https://standardesignature.com`. Register `https://standardesignature.com/api/auth/google/callback` in Google Cloud. Keep the localhost callback registered for local testing.

Password recovery uses `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `SMTP_FROM`. Use the mail provider's submission settings. Organization or company settings can override these values. Test delivery to an authorized address.

Adding missing production settings requires separate approval. Use the existing protected Standard eSign configuration and a private terminal editor or the deployment's secret manager. Preserve the existing `APP_SECRET`, database and storage settings. Check whether PM2 environment values override file values. Never paste secrets into chat, shell command arguments or shared logs. If approved changes alter configuration after backup, make a fresh backup and repeat staging before cutover.

## Evidence and limitations

The source archive is immutable and the separate visual lab is excluded from it. Local build and synthetic tests are recorded in the project tracker. Production backup, restoration, schema compatibility, Google consent, SMTP delivery and cutover remain unverified until the owner runs the relevant steps. The helper's checks require validation against the actual VPS environment before approval.
