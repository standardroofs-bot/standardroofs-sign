# Release execution checkpoint — 16 December 2026

## Current status

The integrated source candidate is packaged and locally built. It has not been deployed. Hostinger discovery reported PM2 on port 3030, PostgreSQL, local persistent storage and the Standard eSign Nginx site. The database connection and backup status still require the focused owner-run check.

## Evidence

- Source archive `artifacts/release-packages/standard-esign-20261216T065030247Z.tar.gz` has SHA256 `5a13709456207b437d80d3a068949b7c6c9762091eb6a9b59d4c88f7ecea9356`.
- The isolated Next.js build passed with 92 static pages. ESLint was unavailable in the installed dependencies.
- `npm run test:auth` passed synthetic registration, password login, recovery through a local SMTP sink, OTP replacement and replay protection, session revocation, tenant isolation, signature completion and PDF retrieval.
- `node scripts/verify-local-auth-config.mjs` passed Google provider redirect, localhost callback, state-cookie issuance, invalid-state rejection and protected dashboard checks with the local environment. Google consent and real email delivery remain unverified.
- The separate visual lab passed its production build and Chrome desktop/mobile checks. WebGL, static fallback, keyboard navigation and responsive layout passed. Two aborted icon requests were successfully rechecked. The visual lab is excluded from the release archive and awaits approval.

## Visual evidence

- [Desktop hero](../artifacts/visual-qa/visual-v3b-production-20261216/home-hero--desktop.png)
- [Mobile hero](../artifacts/visual-qa/visual-v3b-production-20261216/home-hero--mobile.png)
- [Desktop homepage](../artifacts/visual-qa/visual-v3b-production-20261216/home--desktop.png)
- [Browser report](../artifacts/visual-qa/visual-v3b-production-20261216/preview-report.json)
- [Visual lab source](../artifacts/creative-lab/standard-esign-visual-v3)

## Owner actions

Run the focused read-only discovery from Windows PowerShell.

```powershell
Set-Location E:\standardroofs-sign
.\deploy\hostinger-postgres-discovery.ps1
```

Start the latest local production preview in a separate PowerShell window.

```powershell
Set-Location E:\standardroofs-sign
.\scripts\serve-built-preview.ps1 -Port 3032
```

Open http://localhost:3032 and complete Google consent using a dedicated test account. Verify new registration, explicit linking from Settings and dashboard access. Keep passwords and OTPs in the browser.

See [Hostinger execution](HOSTINGER_EXECUTION_2026-12-16.md) for exact backup, isolated restore, staging, administrator remediation, cutover and rollback commands. Production writes require separate owner authorization.

## Readiness

The weighted tracker estimates 59.1% product implementation and 40.3% verification. The release candidate's existing creative estimate remains 64% implementation and 58% verification. The separate visual lab has no owner approval.

Production backup and restore, PostgreSQL migration compatibility, live Google and SMTP authentication, existing-account acceptance and PM2 boot persistence remain unverified. The exposed administrator credential requires immediate authorized rotation and session revocation using the deployed mechanism. No production change or cutover was executed.
