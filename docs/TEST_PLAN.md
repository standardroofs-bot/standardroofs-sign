# Test plan and verification register

**Updated:** 18 December 2026. Tests use synthetic organization names, test email domains and blank document paths. No live signer messages or live payments are sent by these tests.

## Commands

| Command | Purpose | State in this workspace |
|---|---|---|
| `npm test` | Unit, isolated SQLite integration, security and current-source PDF recovery workflows | Passed on 18 Dec, including all checks listed below. |
| `npm run lint` | ESLint with the Next.js ruleset | Configured as an ESLint command, but ESLint packages are not installed; package registry access is currently failing with `ENOTFOUND registry.npmjs.org`. |
| `npm run test:unit` | Node test-runner coverage for credit math, signer state, tenant access, storage paths and HTML escaping | 12/12 passed. |
| `npm run test:security` | Signed-session expiry, tamper rejection and production secret behavior | 5/5 passed. |
| `npm run test:integration` | Push the Prisma schema to an isolated temporary SQLite DB and verify tenant records, status/verification fields and credit ledger consistency | Passed on 18 Dec with isolated disposable SQLite DB. No configured project DB was targeted or changed. |
| `npm run test:auth` | Synthetic signup, OTP recovery, session revocation, tenant isolation and signed-PDF workflow using isolated SQLite and loopback SMTP | Passed on 18 Dec against the prebuilt 16 Dec preview; it does not exercise source changes made after that build. No external email was sent. |
| `npm run test:signing-recovery` | Current-source Next dev app, disposable SQLite, synthetic sign, stale PDF checkpoint recovery and public hash verification | Passed on 18 Dec; rebuilt the PDF, restored `COMPLETED`, verified stored hash and confirmed public response omits signer email. Loopback only; no provider calls. |
| `npm run test:e2e` | Chrome tests for marketing routes, pricing tiers, calls to action and 360px layout; captures desktop/mobile screenshots under `test-results/` | All four browser test cases printed `ok`; runner did not exit or print its summary, so command completion is inconclusive. |
| `npm run test:accessibility` | axe WCAG 2.1 A/AA checks on home, pricing and contact; fails on serious/critical violations | All three route checks printed `ok` with no serious/critical violations; runner did not exit cleanly, so command completion is inconclusive. |
| `npm run visual:qa` | Existing CDP screenshot sweep across 26 public and guarded routes and seven widths | Not yet rerun. Must run in the same host network namespace as Chrome; see [visual QA](VISUAL_QA.md). |
| `npx tsc --noEmit --incremental false` | Full TypeScript check | Passed on 18 Dec. |
| `npx prisma validate` | Schema validation | SQLite and PostgreSQL schemas passed on 18 Dec. |
| `npm run build` | Production compilation and static generation | Earlier build generated 92 routes; latest rerun stalled at optimized build and was interrupted. Current source passed TypeScript separately. |
| `git diff --check` | Whitespace/conflict-marker check | Passed after the latest source changes. |

## Coverage and boundaries

- Unit tests exercise pure helpers and do not claim end-to-end API coverage.
- Security tests cover session integrity, production secret enforcement, Google link policy and pure helpers. Cross-tenant API denial, signer replay/concurrency, revoked-token access, malicious upload handling, payment webhook replay and entitlement bypass still need route-level regression tests.
- Integration test fixtures are synthetic. Never point this suite at `.env`'s configured database; its runner creates a new test database under `prisma/` and deletes it afterward.
- Browser tests do not sign, upload, pay, send emails or contact WhatsApp recipients. Product workflows that need persistent files/providers remain out of scope until a dedicated sandbox is configured.
- The auth workflow starts the build directory in `.preview-build.json`. Until a fresh build completes, it is not a regression test for current API/UI source.
- Do not describe an unexecuted, blocked or source-inspected capability as verified.

## Release gate

Core signing is not accepted until isolated API tests cover two-tenant access, sequential and parallel signing, replay/concurrent submission, expiry, decline/cancel, PDF hash/certificate binding, and failed PDF generation recovery. Production release additionally needs an approved persistent storage configuration, provider sandbox results, dependency audit, legal/compliance review and actual visual screenshot inspection.
