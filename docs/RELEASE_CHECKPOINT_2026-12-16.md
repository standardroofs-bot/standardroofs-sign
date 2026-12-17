# Standard eSignature release checkpoint — 16 December 2026

## Local result

- The isolated Next build completed (92 static pages). Build type checking passed; ESLint was unavailable in the installed dependencies.
- Chrome QA passed on the homepage, login, signup and recovery at desktop and 390px mobile sizes. No uncaught errors, console errors or failed static assets were recorded. WebGL and forced static fallback both initialized. Owner design approval is pending.
- Fresh screenshots and the report: `artifacts/visual-qa/release-candidate-2026-12-16/`.
- Seven unit tests, five security tests and isolated SQLite integration passed. `npm run test:auth` passed against a disposable SQLite database and loopback SMTP sink: signup, dashboard, login/logout, OTP replacement and rate limit, single-use reset, session revocation and secret masking.
- Google provider redirect and state cookie passed. Actual Google registration and linking still require an owner test account; external SMTP delivery is unverified. Existing accounts must sign in and explicitly link Google in Settings.
- Source candidate: `artifacts/release-candidates/standard-esign-20261216T062123192Z/`. All 146 file hashes verified. It contains source only, with no environment files, database, storage or build output. It is not approved for production.

## Windows preview

The intended URL is http://localhost:3032. The runner could not bind `::1:3032` (`EADDRINUSE`), and its listener was not visible to the runner. No existing process was stopped. A temporary runner-only preview at port 3037 was tested and stopped.

In Windows PowerShell:

```powershell
Set-Location E:\standardroofs-sign
.\scripts\diagnose-local-preview.ps1 -Port 3032
```

If the port is free, start the latest completed build in a separate window:

```powershell
Set-Location E:\standardroofs-sign
.\scripts\serve-built-preview.ps1 -Port 3032
```

Keep that window open. If another process owns the port, inspect its PID and stop it only if you confirm it is the stale Standard eSign preview. The launcher never stops listeners. To build fresh, use `.\scripts\start-local-preview.ps1 -Port 3032`; each build uses its own directory.

## Production gates

Run ` .\deploy\hostinger-targeted-discovery.ps1` from the workspace in Windows PowerShell. SSH prompts privately and retains host-key verification. Share only the redacted report. The runner has not accessed production or verified its current live state.

The old public login screenshot shows an exposed administrator credential. Treat it as compromised; arrange targeted rotation or disablement and session revocation through an authorized secure channel. Confirm the deployed session mechanism first. See `docs/AUTH_RELEASE_SECURITY.md`.

Production topology, database/storage backups, isolated restore, migration compatibility, staging customer journeys and rollback remain unverified. No production changes were made. Obtain explicit owner approval before cutover. See `docs/HOSTINGER_RELEASE_PROCEDURE.md`.

## Estimates

The weighted tracker records 59.1% product implementation and 38.1% verification. The previous creative estimate remains 64% implementation and 58% verification pending owner review; these estimates do not represent release approval. See `docs/PROJECT_COMPLETION_TRACKER.json` for evidence and remaining requirements.
