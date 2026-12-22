# Security Audit — 2026-12-14

## Scope

This is an initial source/configuration and dependency review of the current working tree. It is not a penetration test or a complete authorization review. Existing uncommitted application work was present before this audit and has been preserved.

## Changes made

- Production session signing now fails closed unless `APP_SECRET` is configured with at least 32 bytes. Development retains its local fallback. Session signatures use constant-time comparison.
- Newly issued document signing tokens now use 32 cryptographically random bytes encoded as base64url (256 bits), replacing the previous short token format. Existing stored tokens are unaffected.
- Razorpay webhook signatures are checked for valid SHA-256 hex format and compared in constant time.
- Billing no longer upgrades an organization when payment-order creation fails. Demo upgrades require explicit opt-in and are disabled in production; key ID prefix must match `RAZORPAY_MODE`.
- `.env.example` no longer contains a live-mode key example. It shows test-mode placeholders and documents the billing mode.
- Login and signup screens now use the calm-blue brand tokens. Login no longer pre-fills or displays the legacy bootstrap administrator credentials; inputs start empty and the sign-in guidance is generic.
- `prisma/seed.mjs` no longer embeds or prints a fixed bootstrap password. Creating a new seeded administrator requires `SEED_ADMIN_EMAIL` and a unique `SEED_ADMIN_PASSWORD` of at least 16 bytes; the password is hashed with bcrypt and never logged. Existing accounts are not password-reset by the seed.
- Nodemailer was upgraded to 10.6.7. PostCSS is overridden to 8.5.23 to remediate the vulnerable Next.js nested version while retaining Next.js 15.

## Findings that remain

- `xlsx@0.18.5` was the stale npm registry build and had prototype-pollution/ReDoS advisories. It has been replaced with SheetJS's vendor-hosted `xlsx@0.20.3` tarball, the vendor's current published tarball documented in its Node installation guide. Existing `XLSX.read`/`sheet_to_json` use remains compatible. The upload route now limits template files to 25 MB, spreadsheet files to 10 MB, and spreadsheet conversion to 10 sheets and 1,000 rendered rows. `npm audit` no longer reports xlsx. This narrows exposure but does not replace process-level memory/CPU isolation for hostile documents.
- Prisma 6.19.3 pins `deepmerge-ts@7.1.5` and `effect@3.21.0` in its CLI config package. A targeted override now resolves `deepmerge-ts@8.0.2` and `effect@3.22.6` while retaining Prisma 6.19.3. Prisma Client generation, schema validation and the production build passed with those overrides. The risk is limited to Prisma CLI/config tooling rather than an application route invoking these packages.
- A full object-level authorization, rate limiting, CSRF, secret-rotation, backup, and deployment configuration audit remains outstanding. The initial review did not establish these as comprehensively safe.
- The removed bootstrap login details were previously rendered in the public login page and used by the old seed. If that account exists in any local, staging or production database, rotate its password and review its recent sign-in activity; this source fix cannot rotate database credentials or revoke sessions.
- Production storage configuration needs deployment verification: ensure production does not silently depend on ephemeral local disk and that R2/S3 credentials and bucket policies are configured correctly.

## Environment and verification

- `.env` is ignored by Git and was not displayed or copied into this report. `.env.example` is tracked; its billing example was changed to non-secret test placeholders.
- `npx prisma validate` passed.
- `npm run build` passed after source and dependency updates.
- `npx tsc --noEmit` passed after the updated build completed.
- `git diff --check` passed (Git only reported line-ending conversion notices).
- The last successful full and production-only `npm audit` runs reported zero findings after Nodemailer, PostCSS, vendor SheetJS and compatible Prisma CLI overrides. The latest rerun could not contact `registry.npmjs.org` (`ENOTFOUND`), so those zero-finding results are historical, not a current audit.
- The development command runner and desktop browser are in separate loopback network environments: the Next server reported ready, while a separate `curl` and desktop Chrome could not connect to the same `127.0.0.1` port. No public/LAN binding or security restriction was changed. A local Chrome DevTools Protocol screenshot runner has been added for use on the host machine.

## Deployment gate

Before production launch, configure a unique `APP_SECRET` of at least 32 bytes, set Razorpay mode and matching credentials, disable demo billing, verify persistent private object storage, rotate any previously exposed production credentials, verify the formerly rendered bootstrap account is rotated/revoked, and rerun both npm audits when registry connectivity is available.

## Focused application review — 19 December 2026

### Fixes made in source

- Request deletion is now limited to organization owners/admins and draft requests. Sent/completed records cannot be deleted through this endpoint, and the deletion is conditional on the request remaining a draft.
- Signer PDF downloads reject rejected/expired requests and elapsed signing links (completed records remain available to their signer link).
- Public document verification no longer returns signer names or project/document titles. Uploaded verification PDFs are capped at 10 MiB.
- WhatsApp delivery receipts are matched to an organization configured with the event's phone-number ID and applied only when exactly one active signer matches in that organization. Ambiguous receipts are ignored.
- Explicit R2 mode now fails closed when document operations fail; it no longer writes or reads a second local copy silently.
- Public account signup requires a 12-character password and hashes it with bcrypt cost 12. This does not affect existing password accounts or Google sign-in.
- Added standard browser security headers, including HSTS, frame protection, MIME sniffing protection, referrer policy, and a camera/geolocation permissions policy. A Content Security Policy has not been added because current third-party/app script requirements have not yet been mapped.
- Corrected the FAQ grid so its columns plus gap fit the available width. Removed the illustrative API/roadmap section and link from the homepage and removed the duplicate eight-step signing list.
- The real-estate page now says this workflow is not for sale deeds or conveyance of immovable property.

### Remaining security and privacy work

- Login, signup, OTP, geocoding, upload, and webhook endpoints need a production-grade distributed rate limiter and abuse monitoring. No shared limiter was found in this repository review.
- Public signup does not require email verification. Decide the account-verification and abuse controls before scaling public access.
- Request/template mutation authorization needs a full role matrix review. Several existing routes authorize any organization member for template edits/deletes; this review did not change those semantics because the UI/workflow permissions are not fully specified.
- Signer tokens are bearer credentials. Their confidentiality, revocation behavior, logs/referrer exposure, and controls for completed-document links need a dedicated review.
- Selfie/GPS evidence is stored on signer records and may be embedded in PDFs. Production retention, deletion, staff access logs, encryption-at-rest, processor locations, and consent/withdrawal behavior remain unverified. The `liveSelfieCaptured` flag is client supplied and is not liveness or identity proof.
- The Privacy and Terms pages remain explicitly marked drafts. Company identity, processors/subprocessors, cross-border transfer posture, data retention/deletion schedule, support/privacy contact, billing/refund rules, and governing-law clauses require operator confirmation and legal review before publication. Do not present them as finalized.
- Current deployment state, database backup integrity, production headers, object-storage policies, secrets rotation, and live endpoint behavior have not been verified in this source-only pass.
- `npm run test:security` passed (5 tests), `npm run test:unit` passed (12 tests), and `tsc --noEmit` passed. `npm run lint` could not run because ESLint is not installed in the current workspace (`eslint` command unavailable). `npm run build` was attempted and failed because Next.js could not fetch Inter from Google Fonts (`ENOTFOUND fonts.googleapis.com`). Route-level integration tests have not been run for this change set.

### India scope note

The DPDP Act commencement notification (G.S.R. 843(E), 13 November 2025) schedules the main operational provisions 18 months after publication, i.e. 13 May 2027. The DPDP Rules notification (G.S.R. 846(E), same date) schedules Rules 3, 5–16, 22 and 23 on the same 18-month timetable. Treat the date as a readiness deadline, not as permission to defer transparent handling of personal data. The IT Act First Schedule excludes contracts for sale/conveyance of immovable property (and interests in such property) from the Act; obtain Indian counsel advice for document-specific registration and signature requirements.

## Phase A+/B follow-up — 14 December 2026

- Session token signing/verification is extracted to `src/lib/session-token.ts` and tested for valid round-trip, tampering, malformed extra segments, expiration and production fail-closed behavior. The HMAC comparison remains constant-time. Unit tests pass.
- Signing submission now claims a signer with a conditional `updateMany` on both signer state and active parent request state. This closes the straightforward replay/concurrent duplicate-submit race at the database claim point. It is not yet an API integration test because the Prisma schema engine cannot create its isolated test DB in this runner.
- Signer GET expiry and view updates now use active-state conditional updates. This prevents expired-link reads from overwriting completed/rejected requests and avoids duplicate view audit events when the signer claim was already changed.
- Sender cancellation checks the allowed request-state transition and uses compare-and-set on the observed status. The route still records cancellation as `REJECTED` because the existing schema intentionally supports the nine required states and has no `VOIDED` value.
- Notification markup centralizes HTML escaping in `src/lib/html.ts`; the custom organization accent is constrained to a six-digit hex color before CSS interpolation. Unit test covers HTML escaping. URL protocol allowlisting, SMTP header behavior and actual email rendering still require targeted tests.
- Remaining signer-proof risk: `liveSelfieCaptured` is a client-supplied boolean, so the server cannot treat it as authoritative proof of liveness. A browser camera capture flow is not an anti-spoof/liveness vendor verification. Marketing and legal copy must not imply biometric identity assurance.
- Remaining signing reliability risk: signer state is committed before PDF generation and the later request/audit writes. A storage/PDF failure can leave a signer marked signed without a final updated PDF; transactional/outbox recovery and a synthetic PDF failure test remain required.
- Remaining privacy risk: selfie/GPS/photo data is stored on signer records and PDF evidence. Retention, deletion, access logging and encryption-at-rest policy have not been verified.
- `npm run test:integration` is blocked by Prisma's installed schema engine returning an empty `Schema engine error` for a newly isolated SQLite DB (reproduced with explicit `PRISMA_SCHEMA_ENGINE_BINARY`). The existing `.env` DB was not targeted. `npm audit` remains blocked on registry DNS per the earlier audit.
