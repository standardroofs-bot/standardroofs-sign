# Test plan and verification register

**Updated:** 14 December 2026. Tests use synthetic organization names, test email domains and blank document paths. No live signer messages or live payments are sent by these tests.

## Commands

| Command | Purpose | State in this workspace |
|---|---|---|
| `npm run lint` | ESLint with the Next.js ruleset | Configured as an ESLint command, but ESLint packages are not installed; package registry access is currently failing with `ENOTFOUND registry.npmjs.org`. |
| `npm run test:unit` | Node test-runner coverage for credit math, signer state, tenant access, storage paths and HTML escaping | 5 passed. |
| `npm run test:security` | Signed-session expiry, tamper rejection and production secret behavior | 2 passed. |
| `npm run test:integration` | Push the Prisma schema to an isolated temporary SQLite DB and verify tenant records, status/verification fields and credit ledger consistency | Blocked: Prisma schema engine returns an empty `Schema engine error` even when its installed Windows binary is explicitly selected. No configured project DB was targeted or changed. |
| `npm run test:e2e` | Chrome tests for marketing routes, pricing tiers, calls to action and 360px layout; captures desktop/mobile screenshots under `test-results/` | In progress / rerun after fixing the discovered blank pricing route. |
| `npm run test:accessibility` | axe WCAG 2.1 A/AA checks on home, pricing and contact; fails on serious/critical violations | Not yet run. |
| `npm run visual:qa` | Existing CDP screenshot sweep across 26 public and guarded routes and seven widths | Not yet rerun. Must run in the same host network namespace as Chrome; see [visual QA](VISUAL_QA.md). |
| `npx tsc --noEmit` | Full TypeScript check | `npm run build` completed its Next.js type check successfully after the signing-state and pricing changes made before that build; rerun before completion. |
| `npx prisma validate` | Schema validation | Previously passed; rerun before completion. |
| `npm run build` | Production compilation and static generation | Passed before the subsequent pricing page rendering change; rerun before completion. |
| `git diff --check` | Whitespace/conflict-marker check | Not yet rerun. |

## Coverage and boundaries

- Unit tests exercise pure helpers and do not claim end-to-end API coverage.
- Security tests currently cover session integrity and production secret enforcement. Cross-tenant route denial, signer replay/concurrency, revoked-token access, malicious upload handling, admin authorization, payment webhook replay and entitlement bypass still need isolated API/database regression tests.
- Integration test fixtures are synthetic. Never point this suite at `.env`'s configured database; its runner creates a new test database under `prisma/` and deletes it afterward.
- Browser tests do not sign, upload, pay, send emails or contact WhatsApp recipients. Product workflows that need persistent files/providers remain out of scope until a dedicated sandbox is configured.
- Do not describe an unexecuted, blocked or source-inspected capability as verified.

## Release gate

Core signing is not accepted until isolated API tests cover two-tenant access, sequential and parallel signing, replay/concurrent submission, expiry, decline/cancel, PDF hash/certificate binding, and failed PDF generation recovery. Production release additionally needs an approved persistent storage configuration, provider sandbox results, dependency audit, legal/compliance review and actual visual screenshot inspection.
