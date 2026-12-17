# Standard eSignature continuation checkpoint

Saved: 2026-12-15 IST  
Workspace: `E:\standardroofs-sign`

## Work completed in this checkpoint

- Replaced repeated hero document satellites with distinct 3D phone signer and verification certificate models; opened the hero into a light, transparent product stage. Main files: `src/app/(marketing)/hero-scene.tsx`, `src/app/(marketing)/premium-v2.css`.
- Unified login and signup under the premium auth shell. Added account navigation, accessible password show/hide controls, browser autocomplete, and a cleaner business/personal signup flow. Files: `src/components/AuthFrame.tsx`, `src/app/login/page.tsx`, `src/app/signup/page.tsx`, `src/app/globals.css`.
- Added sitemap and robots routes, homepage canonical URL and JSON-LD, and product/industry/integration slugs in the sitemap. Files: `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/(marketing)/page.tsx`.
- Fixed the Windows Prisma integration harness: the runner inherited `RUST_LOG=warn`, which suppressed Prisma schema-engine diagnostics and produced the blank engine error. `scripts/test-integration.mjs` now forces `RUST_LOG=debug` only within the isolated test process. The isolated SQLite integration test passes.
- Added `scripts/start-local-preview.ps1` and `scripts/capture-preview.mjs` for a clean built preview and fresh screenshots.
- Added targeted read-only Hostinger discovery and controlled release notes: `deploy/hostinger-targeted-discovery.ps1`, `docs/HOSTINGER_RELEASE_PROCEDURE.md`.

## Latest verification

- `npm run build`: passed, 92/92 static pages generated. Build notes ESLint is not installed; build continues successfully.
- `npx tsc --noEmit`: passed.
- `npm run test:unit`: 7 passed.
- `npm run test:security`: 2 passed.
- `npm run test:integration`: passed against an isolated temporary SQLite database; production DB was not accessed.
- `npx prisma validate`: passed.
- `git diff --check`: passed; Git emitted line-ending warnings only.
- Local built preview was tested at `http://127.0.0.1:3035` inside a single runner command: `/`, `/login`, `/signup` returned HTTP 200. Fresh desktop and 390 px mobile screenshots were captured; no horizontal overflow was measured on those mobile pages.
- Screenshots are under `artifacts/visual-qa/current-source/`: `home-hero--desktop.png`, `home-hero--mobile.png`, `home-journey--desktop.png`, `home-journey--mobile.png`, `login--desktop.png`, `login--mobile.png`, `signup--desktop.png`, `signup--mobile.png`, plus full-page and `preview-report.json` captures. The targeted agreement-journey view is the best visual evidence; full-page captures can omit scroll-triggered sections because of browser full-page capture behavior.

## Local preview commands for the owner

The runner receives `EACCES` when binding port 3032 even with no listener reported. The runner’s child processes are reaped at the end of a tool call, so the preview is not left running now. On the Windows desktop, open PowerShell:

```powershell
Set-Location E:\standardroofs-sign
.\scripts\start-local-preview.ps1 -Port 3035
```

Keep that window open. Open `http://127.0.0.1:3035`. To create fresh screenshots from another PowerShell window:

```powershell
Set-Location E:\standardroofs-sign
$env:PREVIEW_URL = 'http://127.0.0.1:3035'
$env:PREVIEW_SCREENSHOT_DIR = 'artifacts/visual-qa/owner-review'
node .\scripts\capture-preview.mjs
```

The script writes desktop/mobile homepage, login, signup, and agreement-journey images. It does not print environment values.

## Remaining blockers and owner actions

- Local Google OAuth variable names are present in `.env.local` (values were not read). Google login, new Google registration, and account linking still need an authorized real-browser identity round trip.
- Local OTP email delivery is not configured. Required `.env.local` keys: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. Store values locally in the protected environment file; do not paste them into chat.
- Live production remains unchanged. Run the targeted read-only discovery from Windows PowerShell and share its redacted output:

  ```powershell
  Set-Location E:\standardroofs-sign
  .\deploy\hostinger-targeted-discovery.ps1
  ```

- Backup presence is not restore verification. Production DB/storage restore to isolated staging, migration compatibility, and rollback validation remain unverified. `deploy/deploy-vps.sh` operates in the live app path and must not be used to validate a candidate.
- The reported live public administrator credential panel and affected sessions remain unresolved. The local source contains no matching public credential-panel labels. Keep the live service unchanged until an approved credential-rotation/removal procedure is executed.
- Production cutover requires verified staging/auth acceptance and explicit owner approval. No production command was run.
- Completion tracker still contains the previous conservative estimates pending a deliberate recalculation from the new screenshot and test evidence: 58.8% overall implementation / 31.2% overall verification; creative redesign 56% / 34%. Design approval remains with the owner.
