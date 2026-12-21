# Standard eSignature completion tracker

Current repository implementation and verification percentages are maintained separately in [`docs/PROJECT_COMPLETION_TRACKER.json`](docs/PROJECT_COMPLETION_TRACKER.json). The existing route-coverage score does not count as creative approval. Production acceptance is excluded from every percentage.

| Measure | Current | Evidence |
|---|---:|---|
| Public website route implementation | 100% | Marketing route group serves `/`; live source baseline root redirect was identified; desktop browser check of production `/` landed at `/login`. Local HTTP route check passed in runner. |
| Premium redesign implementation | 48% | Homepage palette, typography, 3D agreement hero and six-stage agreement journey implemented; other public pages and responsive QA remain. |
| Premium redesign verification | 25% | Production build and local HTTP route checks pass; desktop screenshot in `artifacts/visual-qa/premium-v2/desktop.png` predates the last scene adjustment, and current browser review is blocked by runner network isolation. |
| Overall product implementation | 58.8% | Weighted across the 18 product modules in the comprehensive tracker. |
| Overall product verification | 31.2% | Weighted unit/security checks and prior local route checks; live identity and production workflows are excluded. |

## Current local and build status

- Local configuration contains non-empty `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` entries in ignored `.env.local`; their values were never read to output. `NEXT_PUBLIC_APP_URL` points to `http://localhost:3032`.
- Same-process local HTTP checks returned 200 for `/`, `/login`, `/signup`, `/forgot-password`, `/products/electronic-signatures`, `/pricing` and `/api/health`; `/dashboard` and `/api/auth/google/start` returned expected 307 redirects. The server is stopped after checks. The desktop browser cannot reach the runner network, so browser accessibility is not verified from this desktop.
- Marketing navigation now exposes separate `Log in`, `Register`, `Open workspace` and `Get started` actions. Open workspace targets the protected `/dashboard`; the public homepage and existing application routes are built in the same Next.js application.
- The latest clean production build passed with a 2 GB Node heap and one Next worker, generating all 90 static pages. Earlier errors showed missing `.next/server/vendor-chunks/next.js` during prerender and native worker exits under memory/concurrency pressure. The constrained build passed; no Three.js SSR failure was reproduced. Full log: [`build.log`](artifacts/recovery-checkpoint/build.log).
- `npx tsc --noEmit` and `npx prisma validate` passed. Unit tests: 7 passed. Session security tests: 2 passed. `npm test` stops at integration tests because Prisma reports a schema-engine setup error; no customer database was used.
- Google authorization URL and callback target were previously checked locally; invalid OAuth state is rejected. A real Google login, new customer creation, account linking and resulting session are pending an owner-authenticated Google browser session.
- OTP request, verify and reset routes implement short expiry, per-email issuance limits, per-code attempts, signed reset authorization, atomic single-use consumption, password update and session-version revocation. SMTP delivery and full reset with a controlled mailbox are pending provider verification.

## Production and remaining work

- Read-only desktop browsing of the production root ended at `/login`. The repository baseline `src/app/page.tsx` explained the previous behavior: signed-out visitors were redirected to `/login`. Current source replaces that root with the marketing page route group. Production has not been changed.
- The live login screen visibly includes a default administrator credential panel. Values are not copied into project documentation. The owner should rotate or disable that default account immediately using the normal secure account process.
- Hostinger infrastructure is not yet identified: no SSH config exists in this workspace, port 22 is unreachable from the runner, and its outbound request to production failed. The repository deployment script describes a PM2/port-3030 target, but that is only prepared configuration and is not evidence of the actual server setup.
- A redacted read-only discovery helper is available at [`hostinger-readonly-discovery.ps1`](deploy/hostinger-readonly-discovery.ps1). Run it from Windows PowerShell on the laptop where SSH works; it excludes environment values, database rows, backup filenames and customer files. Its output is needed before a production-specific backup check, schema comparison, or rollback plan can be prepared.
- Repository deployment templates are alternatives, not verified live state: Docker Compose describes a service on port 3030 with `./storage:/app/storage`; the Nginx template proxies to `127.0.0.1:3030` but retains a placeholder domain; the PM2 config also targets port 3030. The Hostinger script requires approval and backup verification and applies an additive PostgreSQL migration. None has been run; production data is untouched.
- To make `http://localhost:3032` available outside the isolated runner, start `npm run start:local` in the user's terminal. Then capture desktop/mobile screenshots and verify reduced-motion and navigation behavior.
- Complete an owner Google login and first-time registration, then verify secure existing-account linking and session issuance.
- Configure a controlled SMTP test recipient and verify OTP delivery, expiration, attempt limits, single-use reset and revocation.
- Resolve the Prisma integration harness and run the complete authentication workflow.
- Review remaining public product/solution pages against the creative direction and obtain owner design approval.
- Read-only Hostinger schema/version discovery, current backup validation, rollback planning, Google callback confirmation and explicit production deployment approval remain required. Production remains unchanged.
