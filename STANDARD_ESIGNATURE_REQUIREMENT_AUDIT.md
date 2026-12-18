# Standard eSignature — Product Requirement Audit

**Audit date:** 18 December 2026
**Repository / branch:** `E:\standardroofs-sign` / `codex/premium-marketing-redesign`
**Scope:** source, Prisma schemas, repository test evidence and recorded development/release checkpoints. Local code and documentation corrections were made; no database, provider, payment, WhatsApp, GitHub push, or production actions were completed.

> **Source and traceability note:** The original “Standard eSignature – Website & Platform Development Requirements” was supplied as an attachment on 18 December 2026 and reviewed for this update. Matrix entries marked **[reconstructed]** are concise paraphrases grouped into traceability IDs; they are not verbatim clauses. Phase mappings in this report follow the supplied document's Phase 1 (Core Product), Phase 2 (Advanced Verification), and Phase 3 (Business & Enterprise) definitions.

## 1. Executive summary

The repository contains a substantial Next.js SaaS application, not merely a marketing shell: password and Google-auth foundations, personal/business organization records, templates, document requests, tokenized signer pages, PDF assembly, verification evidence, credits, configurable dispatch, reminders, dashboards and a Super Admin surface are present in code. That is evidence of implementation, not evidence that the whole commercial service works reliably in production.

The main launch blockers are end-to-end signing and recovery verification, recurring payment lifecycle, provider delivery validation, incomplete security/tenant tests, operational controls, and unverified production configuration. A critical continuous workflow from business signup through verified final PDF and dashboard/audit updates has **not** been demonstrated as one safe functional test. Several individual operations are code-inspected only. Client-reported “live selfie” is not server-verified liveness. Dedicated database/storage fields are legacy metadata and are not dynamically routed by the application. On 18 December, notification mark-read updates were scoped to the active organization; the route-level tenant boundary still needs an integration test.

The marketing site and premium redesign are implemented, but the product demo is illustrative/synthetic and is not the actual signing application. On 18 December, local corrections aligned the plan limits/prices with the supplied document, made unpriced plans contact-only, blocked live checkout until recurring billing is supported, removed the shared team-password fallback, disabled unused database-credential settings, and corrected legal/security claims. No endorsement, certification or legal-effectiveness claim is made here.

**Current local verification:** TypeScript passed after the current source changes; both Prisma schemas validated; unit tests passed 12/12, isolated database integration passed, security tests passed 5/5, and current-source signing-recovery integration passed. The auth/PDF journey passed against the prebuilt 16 Dec preview, so it does not verify current-source changes. The latest production build stalled during optimized compilation and was interrupted; the earlier build generated 92 routes. Marketing E2E and accessibility checks printed passing results for all cases, but their runners did not exit cleanly, so command completion is inconclusive. ESLint is not installed. Real provider and production acceptance remain unverified.

### Completion snapshot

Percentages use equal-weight requirement rows in the matrix, with **Implemented = 1**, **Partially implemented = 0.5**, **Not implemented/Blocked = 0**. Verification uses **functional test = 1**, **automated test = 1**, **code inspected only = 0.25**, and **test failed/not tested = 0**. These are traceability indicators, not reliability probabilities. For historical evidence, “verified” means a repository checkpoint documents a passing check; it does not mean it was rerun in this audit. Marketing’s browser evidence is from the immediately preceding redesign task. Future-only rows are omitted. Category denominators: marketing WEB (3); authentication ACC-04–06 (3); personal ACC-01 + DASH-01 (2); business ACC-02/03 + DASH-02/03 (4); remaining categories use the corresponding ID-prefix rows. The baseline snapshot is 47 non-future rows: implementation 25.5/47 = 54%; verification 20.25/47 = 43%. These rounded baseline scores were not recomputed after the latest local fixes and test evidence. Phase mappings and denominators are explicit in §9.

| Area | Implementation | Verification | Assessment |
|---|---:|---:|---|
| Marketing website | 67% | 75% | Core routes and redesign present; privacy/terms legal review, accessibility and owner visual acceptance still need review. |
| Authentication | 67% | 100% | ACC-04–06; password/session and Google account-link policy have automated evidence, but real Google provider login is unverified. |
| Personal accounts | 50% | 63% | ACC-01 and DASH-01; signup/account type exists, but personal lifecycle and entitlement checks are incomplete. |
| Business accounts | 50% | 44% | ACC-02/03 and DASH-02/03; workspace exists, but invites, role matrix and tenant boundaries are incomplete. |
| Core signing engine | 60% | 40% | Token signing, orchestration, PDF and hash paths exist; critical workflow and failure recovery are unverified. |
| Document management | 60% | 25% | Template/PDF/storage and conversion paths exist; full editor behavior, lifecycle and malicious-file handling are not validated. |
| WhatsApp integration | 50% | 20% | Dispatch/reminder code and deep-link fallback exist; no provider delivery evidence. |
| Advanced verification | 50% | 25% | Camera/GPS evidence paths exist; liveness assurance and consent/data lifecycle are incomplete. |
| Billing and subscriptions | 50% | 44% | Catalog now matches the requested limits/prices; recurring billing, yearly checkout and provider lifecycle remain blocking gaps. |
| Super-admin panel | 33% | 25% | Administrative UI/API exists; role authorization and tenant isolation are not sufficiently tested. Unused database credential fields are no longer returned or editable. |
| Security controls | 42% | 54% | Some meaningful hardening and pure tests; authorization, privacy, operations, and penetration coverage incomplete. |
| Phase 1 — Core Product | — | — | Product foundations exist; end-to-end signing, payments, quotas and tenant authorization still need acceptance evidence. |
| Phase 2 — Advanced Verification | — | — | Selfie/location code exists; liveness, consent handling, retention and provider reminders remain incomplete or unverified. |
| Phase 3 — Business & Enterprise | — | — | Organization/team foundations exist; safe invite acceptance, public APIs and regulated eSign are not complete. |
| Overall current product scope | **54%** | **43%** | 47 current-scope rows; implementation score 25.5/47; verification score 20.25/47. |

Scores are calculated from the rows in §2 using the formula above. The per-area summary rounds to whole percentages. Phase scores map requirement rows to the supplied three development priorities; marketing and cross-cutting security are reported separately where they do not fit one phase cleanly.

## 2. Requirement traceability matrix

**Status vocabulary** follows the requested values. Test references: **T1** = current `npm test` unit portion (12/12 pass); **T2** = current `npm test` security portion (5/5 pass); **T3** = synthetic `npm run test:auth` on isolated SQLite/loopback SMTP using the prebuilt 16 Dec preview (pass, but not current-source evidence); **T4** = current isolated `npm test` integration portion (pass; historical engine failure is superseded); **T5** = marketing preview browser sweep/build plus latest E2E checks (four cases printed `ok`, but runner shutdown/summary was inconclusive); **T6** = current-source `npm run test:signing-recovery` integration (pass: stale PDF checkpoint rebuilt, request returned to COMPLETED, stored hash verified, and signer email omitted); **TP** = `docs/TEST_PLAN.md` register (accessibility checks printed three `ok` results, runner shutdown inconclusive; visual QA not run). “Code inspected only” does not imply route behavior passed.

| ID | Original requirement description (source wording) | Implementation | Verification | Source / API / data / tests | Gap, dependency and recommended next action |
|---|---|---|---|---|---|
| OBJ-01 | **[reconstructed]** Provide a multi-tenant electronic signature SaaS for individuals and businesses. | Partially implemented | Code inspected only | `PROJECT_PLAN.md`; `prisma/schema.prisma` (`Organization`, `User`, `Membership`); `/api/auth/signup`, `/api/organizations`; T1 tenant-access helper only | Tenant abstractions exist, but end-to-end cross-tenant API/file access coverage is absent. Add isolated two-tenant API authorization tests before launch. |
| OBJ-02 | **[reconstructed]** Support affordable, mobile-first signing and WhatsApp-based delivery. | Partially implemented | Code inspected only | `src/app/(marketing)/*`; `/api/requests`, `/api/sign/[token]`; `SignatureRequest`, `Signer`; T5 | Marketing/demo is not evidence of customer workflow/provider delivery. Execute synthetic mobile flow with provider sandbox and delivery receipts. |
| ACC-01 | **[reconstructed]** Register and manage personal accounts. | Partially implemented | Automated test passed | `src/app/api/auth/signup/route.ts`; `src/app/api/auth/login/route.ts`; `User`, `Organization`, `Membership`; T3 auth journey | Signup supports PERSONAL type but defaults to BUSINESS; account conversion/profile/deletion and personal entitlement path need verification. Test full personal lifecycle. |
| ACC-02 | **[reconstructed]** Register and manage business accounts/workspaces. | Partially implemented | Automated test passed | `/api/auth/signup`; `Organization`, `CompanySettings`, `Membership`; T3 | Business organization is created on signup; company lifecycle, settings, owner transfer, suspension and tenant-boundary behavior are not proven. Add API tests. |
| ACC-03 | **[reconstructed]** Invite users and assign business roles. | Partially implemented | Automated helper test passed | `/api/organizations`; `Membership`, `User`; T1 workspace role policy | Workspace management now uses the active organization's OWNER/ADMIN membership rather than the global user role. New members are still provisioned directly with an initial password; an expiring email acceptance flow and full route role-matrix tests remain. |
| ACC-04 | **[reconstructed]** Secure login, logout and session handling. | Implemented | Automated test passed | `/api/auth/login`, logout; `src/lib/auth.ts`, `src/lib/session-token.ts`; `User.sessionVersion`; T2, T3 | Core password/session logic passed tests and historical auth journey. Add route-level abuse/rate-limit tests, session revocation tests for admin changes and production cookie/config verification. |
| ACC-05 | **[reconstructed]** Recover account access with verified password reset. | Implemented | Automated test passed | auth reset routes and `PasswordResetChallenge`; T3 reset OTP replacement/rate limit/single use/revocation | Historical synthetic flow covers core reset behavior. Re-run against current branch and add mail-provider delivery, expiry/rate-limit boundary tests. |
| ACC-06 | **[reconstructed]** Allow Google authentication and safe account linking. | Partially implemented | Automated test passed | Google auth routes; `User.googleSubject`; `src/lib/google-link-policy.ts`; T2 and T3 redirect/state | Policy and redirect/state are tested; actual Google provider login/signup/linking is unverified and requires OAuth credentials/provider sandbox. |
| BILL-01 | **[reconstructed]** Offer defined personal/business subscription plans and prices. | Partially implemented | Automated test passed | Marketing `/pricing`; `src/lib/plans.ts`; `Organization.planTier`, limits; T1 | Current plan catalog now uses 10 free, Standard 100/₹1,500, Business 500, Business Pro 1,000 and custom Enterprise. Custom-price tiers are contact-only. Yearly prices are displayed publicly but the billing engine has no annual plan selection. Add route-level entitlement tests and confirm business storage limits. |
| BILL-02 | **[reconstructed]** Purchase, renew, change and cancel paid subscriptions. | Partially implemented | Code inspected only | `/api/billing/create-subscription`, `/api/webhooks/razorpay`; organization Razorpay fields; `CreditTransaction`; TP | The configured payment path creates one-time Razorpay orders, not recurring subscriptions. Live checkout now returns 503 until renewal/cancellation is implemented. Add recurring subscription lifecycle, invoices/history, and sandbox idempotency tests before enabling paid checkout. |
| BILL-03 | **[reconstructed]** Allocate, reserve and refund document credits. | Partially implemented | Automated test passed | `src/lib/credit-ledger.ts`; `/api/requests`; `CreditTransaction`; T1 and T4 | Credit reservation, no-overdraw and ledger reconciliation pass isolated tests. Duplicate payment events, provider refunds, recurring renewals and failure recovery still need sandbox/webhook coverage. |
| BILL-04 | **[reconstructed]** Enforce plan quotas, storage and document limits consistently. | Partially implemented | Code inspected only | `src/lib/plans.ts`; request/upload routes; `Organization` quota fields; `SignatureRequest` | Multiple legacy/public catalogs and route enforcement need reconciliation; test quota boundaries and plan changes with DB. |
| DOC-01 | **[reconstructed]** Upload PDF and supported office documents for signing. | Partially implemented | Code inspected only | upload/template APIs; `src/lib/storage.ts`, `src/lib/convertToPdf.ts`; `Template.pdfPath`; TP | PDF and DOCX/XLSX/CSV conversion paths are present; upload authorization, content sniffing, resource exhaustion, storage persistence and real file cases require isolated tests. |
| DOC-02 | **[reconstructed]** Edit/prepare documents and place signature fields before sending. | Partially implemented | Code inspected only | `/editor`, `/templates`, `/requests/new`; `src/app/(app)/...` editor components; `Template.fieldsJson`, `SignatureRequest.fieldsJson` | UI and JSON field path exist. Coordinate/page-size/zoom accuracy and field validation lack end-to-end PDF render evidence. Add field geometry regression suite. |
| DOC-03 | **[reconstructed]** Support document editing, combining/splitting or other specified PDF operations. | Partially implemented | Code inspected only | PDF editor routes/components; `src/lib/pdf.ts`; upload and request APIs | Basic PDF utilities exist; exact original requirement wording is unavailable and operation coverage is not demonstrated. Map each required operation and test output. |
| DOC-04 | **[reconstructed]** Create and reuse templates. | Implemented | Code inspected only | `/api/templates`; `Template`; `TemplateBuilderClient`, `PdfEditorClient` | CRUD and field JSON paths exist. Tenant isolation, versioning, deletion and stored file lifecycle need API integration tests. |
| DOC-05 | **[reconstructed]** Store documents securely and enforce capacity. | Partially implemented | Code inspected only | `src/lib/storage.ts`, `storage-path.ts`; `Template`, `SignatureRequest`, `Organization` | Local filesystem/R2/S3 adapter and traversal guard exist. Production persistence, private bucket policies, encryption, retention and quota consistency unverified. |
| SIGN-01 | **[reconstructed]** Let recipients review and sign from a mobile link without a full account. | Implemented | Code inspected only | `/s/[token]`, `/sign/[token]`; `/api/sign/[token]`; `Signer.token`; `PhotoLocationCapture`, `SignaturePadModal` | Token signer flow is implemented; expiry/replay/concurrent signing, consent and mobile browser behavior need API/browser test. |
| SIGN-02 | **[reconstructed]** Place two signatures in the document. | Partially implemented | Code inspected only | template/request `fieldsJson`; signer `fieldValuesJson`; `src/lib/pdf.ts`; marketing feature claim | Multiple signature fields can be represented/rendered, but no test proves exactly two placements, independent signer mapping and final PDF geometry. Add two-signer/two-field output test. |
| SIGN-03 | **[reconstructed]** Support signer ordering, decline/reassign and request lifecycle actions. | Partially implemented | Automated test passed | `/api/requests`, `/api/sign/[token]`; `SignatureRequest.status/signingOrder`, `Signer.status/role`; T1 state helper | State helper/replay guard unit tests pass; route transitions, sequential/parallel, cancellation/decline and partial completion need isolated DB API tests. |
| SIGN-04 | **[reconstructed]** Generate and deliver a completed signed PDF. | Partially implemented | Code inspected only | `/api/sign/[token]`; `src/lib/pdf.ts`, `src/lib/storage.ts`; request signed path/hash; TP | PDF assembly and completion email path exist. Signer is committed SIGNED before PDF finalization; PDF/storage failure can strand inconsistent state. Implement transaction/outbox/retry and inject-failure tests. |
| SIGN-05 | **[reconstructed]** Verify document integrity and provide signing evidence/certificate. | Partially implemented | Code inspected only | `/api/verify`; `src/lib/pdf.ts`; `SignatureRequest.originalHash/signedHash`; `AuditEvent` | Hash/certificate/QR paths exist; GET does not recompute stored PDF hash and request ID/hash lookup returns signer names/emails/status. Verify binding/output and minimize public PII. |
| WA-01 | **[reconstructed]** Provide WhatsApp delivery or a usable WhatsApp signing link. | Partially implemented | Code inspected only | `src/lib/dispatch.ts`; request channel settings; signer token; T5 only page/demo | Automated dispatch and deep-link fallback exist. No end-to-end device/link result, opt-in evidence or delivery callback. Run controlled sandbox with synthetic recipient only. |
| WA-02 | **[reconstructed]** Integrate WhatsApp Business API for automated invitations. | Partially implemented | Not tested | `src/lib/dispatch.ts` Meta Cloud API path; `/api/requests`; no provider delivery records demonstrated | Source sends a text body; provider template/window rules, credentials, approved templates, consent and delivery receipts are unverified. Configure provider sandbox and test approved message flow. |
| WA-03 | **[reconstructed]** Provide alternate configured email/SMS channels and fallbacks. | Partially implemented | Code inspected only | `src/lib/dispatch.ts`; `/api/requests`; config/env | SMTP, MSG91/Fast2SMS and generic webhook code present. Only loopback SMTP covered historically for auth; external send, retries and provider failures unverified. |
| WA-04 | **[reconstructed]** Send automated reminders and expire stale links/requests. | Partially implemented | Code inspected only | `/api/cron/reminders`; `SignatureRequest.lastReminderAt/expiresAt`; `AuditEvent` | Cron logic has secret check and cooldown; schedule, duplicate prevention under concurrency, external send and expiry behavior not tested. Add idempotent cron integration tests. |
| WA-05 | **[reconstructed]** Notify customer and return completed PDF after all signing. | Partially implemented | Code inspected only | `/api/sign/[token]`; `src/lib/dispatch.ts`; `Signer`, request completion state | Email completed-copy path depends on SMTP; no proof of delivery/retry/WhatsApp notification and failures do not appear transactionally recovered. Add notification outbox and provider receipt tests. |
| VER-01 | **[reconstructed]** Capture a live selfie and place evidence in signed PDF. | Partially implemented | Code inspected only | `/api/sign/[token]`; `PhotoLocationCapture.tsx`; `Signer.selfieData/selfieIsLive`; `src/lib/pdf.ts` | Browser camera evidence and PDF inclusion exist. “Live” is client boolean; no server anti-spoof/liveness attestation. Rename evidence accurately or integrate validated liveness service; test permissions/retention. |
| VER-02 | **[reconstructed]** Capture optional GPS only with permission and include evidence as configured. | Partially implemented | Code inspected only | request/sign APIs; `PhotoLocationCapture`; `Signer.gpsLatitude/gpsLongitude/address`, request `requireGps` | Geolocation and required flag exist. Permission-denied/optional behavior, consent language, accuracy, retention and reverse-geocode disclosure are untested. Add browser tests and policy. |
| VER-03 | **[reconstructed]** Include selfie/signature evidence and any specified identity evidence in the PDF. | Partially implemented | Code inspected only | `src/lib/pdf.ts`; `Signer.selfieData/fieldValuesJson/attachmentsJson`; `SignatureRequest` | Selfie/GPS/signature embedding paths exist. Evidence order, metadata correctness and attachments remain untested. Verification now recomputes stored PDF hashes, but the route still needs an API integration test. |
| TRACK-01 | **[reconstructed]** Track request status and progress in dashboards. | Implemented | Code inspected only | `/api/requests`, request detail APIs; `DashboardClient`, `RequestDetailClient`; `SignatureRequest`, `Signer` | Status model and UI exist. Reconciliation for send failure, signer partial states and dashboard refresh is not tested end-to-end. |
| TRACK-02 | **[reconstructed]** Keep auditable signing and administrative history. | Partially implemented | Code inspected only | `AuditEvent`; sign/request/admin routes; `/api/notifications` | Audit events are written in relevant flows, but event-chain completeness, export, immutable integrity and role visibility are not proven. Mark-read mutation is now scoped to active organization; add a two-tenant route test. |
| DASH-01 | **[reconstructed]** Provide personal account dashboard and document views. | Partially implemented | Code inspected only | `/dashboard`, `/drive`; `DashboardClient`; organization-scoped APIs | Dashboard exists, but personal-specific experience and ownership/entitlement rules are not end-to-end tested. |
| DASH-02 | **[reconstructed]** Provide business workspace, team and request dashboards. | Partially implemented | Code inspected only | `/dashboard`, `/templates`, `/requests`; `Organization`, `Membership`; T3 auth only | Workspace shell and data models exist; team workflow, role restrictions, shared files and cross-tenant denial require test matrix. |
| DASH-03 | **[reconstructed]** Manage files, storage usage, templates and document records. | Partially implemented | Code inspected only | `/drive`, `/templates`; `Template`, `SignatureRequest`, `Organization` storage fields | UI/model evidence exists; usage rollups, deletion, retention and quota reconciliation not verified. |
| ADMIN-01 | **[reconstructed]** Provide centralized Super Admin management of organizations, users and plans. | Partially implemented | Code inspected only | `/admin`; `/api/admin`; `AdminDashboardClient`; `Organization`, `User`; `SUPER_ADMIN` | Admin UI/API exist. Legacy database/storage credential fields are no longer exposed or editable. Authorization and destructive actions still need API tests. |
| ADMIN-02 | **[reconstructed]** Receive and manage contact/demo inquiries centrally. | Partially implemented | Code inspected only | `/api/contact`, `/api/admin/contact-inquiries`; `ContactInquiry`; `/admin` | Persistence and admin view exist. Validation, spam/rate limits, tenant-independent access and retention require tests. |
| ADMIN-03 | **[reconstructed]** Isolate enterprise tenants using dedicated database/storage where required. | Not implemented | Code inspected only | `Organization.customDatabaseUrl/customStorageBucket`; `src/lib/prisma.ts`, `src/lib/storage.ts`; no dedicated routing evidence | Fields are configuration placeholders. Prisma uses shared singleton client and storage uses global adapter config; implement secure per-tenant routing or remove unsupported dedicated-isolation representation. |
| WEB-01 | **[reconstructed]** Provide public marketing pages and preserve existing URLs/navigation. | Implemented | Verified through functional testing | `src/app/(marketing)/**`; T5 route sweep (prior task) | Route set and sampled navigation were checked locally; full route/link check and production parity still required. |
| WEB-02 | **[reconstructed]** Provide a premium product showcase using actual software interface. | Partially implemented | Verified through functional testing | `(marketing)/product-tour.tsx`, `cinematic-hero.tsx`, `cinematic-scene.tsx`; T5 | Product hero/tour uses synthetic illustrative data; it is not the actual logged-in product interface. Retain explicit “preview” labeling or embed truthful, sanitized actual UI. |
| WEB-03 | **[reconstructed]** Present truthful features, integrations, pricing and legal/security information. | Partially implemented | Code inspected only | Marketing pages; `/pricing`, `/integrations`, `/security`, `/trust`, `/privacy`, `/terms`; `docs/COMMERCIAL_READINESS.md` | V3 pages exist and public plan prices/limits align with the catalog. Legal pages are drafts; roadmap/availability claims and SEO/structured data still need review. Do not publish certification/legal assurance claims without evidence. |
| SEC-01 | **[reconstructed]** Protect credentials, sessions and signing tokens. | Partially implemented | Automated test passed | `src/lib/auth.ts`, `session-token.ts`; auth/sign APIs; T2, T3 | HMAC session tests and token entropy changes documented. Password policy, abuse throttling, token expiry/revocation and live headers/cookies need broader tests. |
| SEC-02 | **[reconstructed]** Enforce tenant boundaries and role-based authorization. | Partially implemented | Automated test passed | `src/lib/organization-access.ts`, `canManageOrganization`, API routes; membership/organization models; T1/T4 | Workspace mutations now use membership-scoped roles, and database integration covers tenant-scoped records. Cross-tenant route/file/admin regression coverage remains incomplete. |
| SEC-03 | **[reconstructed]** Protect secrets and sensitive organization/provider configuration. | Partially implemented | Code inspected only | `/api/admin`; `Organization` custom DB/storage fields; `.env.example`; security docs | Admin API returns sensitive custom connection/storage configuration. Redact all secrets at serialization, rotate exposed values, test masking. Never inspect ignored `.env` in audit. |
| SEC-04 | **[reconstructed]** Protect signer identity, selfie, GPS and audit data. | Partially implemented | Not tested | `Signer` selfie/GPS/attachments fields; `AuditEvent`; `/api/verify`, signer routes | Data is persisted and may be embedded in PDFs; retention, deletion, access audit, encryption and public verification PII exposure need design and tests. |
| SEC-05 | **[reconstructed]** Secure uploads, webhooks, public endpoints and storage. | Partially implemented | Automated test passed | `storage-path.ts`, upload/billing/sign APIs; T1 path and T2 webhook/session evidence | Traversal helper and signature validation have limited evidence; MIME/content parsing, rate limiting, CSRF, SSRF, replay and private bucket policies remain unverified. |
| SEC-06 | **[reconstructed]** Operate with secure production configuration, backups and recovery. | Not implemented | Not tested | `docs/SECURITY_AUDIT.md`, `docs/MASTER_ROADMAP.md`, release checkpoints | No production backup/restore drill, persistent storage validation, incident runbook or configuration proof found. Establish staging/recovery gate before production readiness. |
| FUT-01 | **[reconstructed]** Add Aadhaar eSign/CCA/regulated identity assurance. | Future scope | Not tested | Architecture dossier, roadmap P4 | Explicit external-provider/legal dependency. Excluded from current completion. Do not claim eSign/QES/identity certification. |
| FUT-02 | **[reconstructed]** Add regional language signing support. | Future scope | Not tested | Architecture dossier Stage 2 | No implementation evidence; define supported languages, signer localization and PDF font coverage before scheduling. Excluded. |
| FUT-03 | **[reconstructed]** Publish public developer API, OAuth credentials and outgoing webhooks/SDK. | Future scope | Not tested | `docs/MASTER_ROADMAP.md` P3; `/developers`, `/api-docs` marketing routes | Public pages describe availability/roadmap; production API credential, OAuth, SDK and signed outgoing webhook system not found. Excluded. |
| FUT-04 | **[reconstructed]** Integrate ERP/CRM/cloud-drive systems. | Future scope | Not tested | `docs/MASTER_ROADMAP.md` P3; integration catalog | Catalog/marketing presence is not a connector; no OAuth sync implementation verified. Excluded. |
| FUT-05 | **[reconstructed]** Add AI clause summary/search/automation. | Future scope | Not tested | Architecture dossier Stage 3; roadmap | No implementation found; requires privacy/access/retention and accuracy controls. Excluded. |

## 3. Critical end-to-end workflow trace

| Step | Evidence in code | Status / gap |
|---|---|---|
| Business registration | Signup creates organization, ADMIN user, OWNER membership and initial credits transactionally. | Present; not reverified through current full flow. Role/company lifecycle incomplete. |
| PDF upload | Template/upload/storage and conversion paths exist. | Code-inspected; tenant/upload/storage integration not tested. |
| Signature field placement | Editor/template field JSON and PDF coordinate rendering exist. | Code-inspected; geometry/required field output lacks test. |
| WhatsApp delivery | Dispatch module supports Meta Cloud API and fallback/link options. | Not tested; no delivery receipt/provider sandbox. |
| Mobile signing | Tokenized `/s/[token]` and `/sign/[token]` routes plus signing UI. | Code-inspected; full mobile signer journey not verified in current audit. |
| Live selfie | Browser camera capture, client `liveSelfieCaptured` flag, selfie storage/PDF insertion. | Partial; no server liveness proof, so it cannot substantiate anti-spoof or identity verification. |
| Optional GPS | Request flag and browser geolocation/capture path. | Partial; consent/denial/retention and optional behavior not validated. |
| Two signature placements | Multiple field values/roles and PDF rendering paths. | Partial; exact two-position and distinct signer binding not tested. |
| Final signed PDF | PDF assembly/hash, completion state and email copy path. | Partial; signer evidence is persisted before PDF generation. A retry path now rebuilds from stored evidence, but the route needs current-source failure-injection verification. |
| Integrity verification | `/api/verify` accepts hash or request ID; uploaded file hash comparison path exists. | Partial; GET does not recompute the stored PDF and lookup can expose signer PII. |
| Customer notification | SMTP completed-copy function and configured dispatch. | Partial; actual delivery/retry and failure recovery untested. |
| Dashboard update | Request and signer statuses power dashboard/request detail. | Present in code; state reconciliation and live refresh not tested. |
| Audit trail | AuditEvent writes on viewed/signed/request/reminder events. | Partial; completeness/immutability unproven; mark-read is organization-scoped but lacks route-level regression evidence. |

**End-to-end conclusion:** No verified complete chain currently exists in evidence. The local test plan expressly requires a synthetic automated signup → create/upload → prepare → send → sign → PDF/certificate/QR verification test and notes it has not passed. An isolated integration suite passes, but it is not the full critical signing workflow; external WhatsApp/payment/email sends were not attempted. Treat the workflow as **partially implemented, not accepted**.

## 4. What is implemented, partial, missing, and unverified

### Implemented (code exists; narrow tests pass where stated)

- Next.js public marketing route group and core public URLs; premium V3 visual system and animated hero/product-tour work in the current branch.
- Password login/signup, signed sessions, password-reset flow and Google-link policy. Unit/security suite passed in this audit (see §7).
- Prisma data structures for organizations, memberships, templates, requests, signers, audit events, inquiries and credit transactions.
- Token-based signer UI and API, request status orchestration paths, PDF generation/hash/certificate/QR utilities, selfie/GPS capture paths.
- Credit math/state helper, tenant access helper, storage traversal helper, escaped notification markup: tested as pure functions in T1.
- Configurable dispatch and reminder routes; administrative UI/API and contact inquiry model.

### Partially implemented

- Personal/business account lifecycle and role/invitation experience.
- Template/document upload, editing, field placement, final PDF output and integrity verification.
- WhatsApp Business/email/SMS integrations and reminders (code path only; provider not verified).
- Selfie/GPS evidence and two-signature placement (capture/rendering paths; assurance/output not proven).
- Plans, billing, credit enforcement and quotas (public prices and limits are aligned; recurring billing, yearly options, invoices and webhook lifecycle remain incomplete).
- Audit trail, dashboards, Super Admin operations and marketing product claims.

### Missing or materially incomplete for current scope

- End-to-end two-tenant API/file authorization suite; database-backed integration test passes in isolation, but critical API authorization and workflow coverage remain incomplete. Workspace administration now uses membership-scoped roles.
- Public document verification now hashes the stored PDF and compares it with the recorded digest; signer emails were removed from its public response. Route-level tests remain outstanding.
- Reliable transactional finalization/outbox so signer, PDF, status, notification and audit cannot diverge. A signed-count checkpoint and safe retry path now rebuild a missing/stale PDF from persisted evidence; failure-injection and concurrent-signer tests are still needed.
- Server-validated liveness if the product intends to claim a live/anti-spoof selfie check.
- Canonical pricing/entitlement catalog; sandbox-proven subscription/renewal/cancel/refund lifecycle; self-serve top-up proof.
- Actual dynamic per-organization dedicated database/storage routing despite schema fields representing it.
- Comprehensive rate limiting/abuse controls, privacy retention/deletion, persistent storage/backup/restore, release/incident operations evidence.
- Verified WhatsApp template/consent/delivery receipts, real completed-document notification and production provider configuration.
- Complete production-grade implementation and acceptance evidence across all requested phases. The attachment has been reviewed; matrix IDs are reconstructed because its requirements are not numbered.

### Failed, blocked, or not tested

- Earlier `npm run test:integration` attempts were blocked by the Prisma schema engine, but a fresh isolated run on 18 December passed; the earlier failure is superseded.
- Accessibility route checks printed passing results, but the runner did not exit cleanly. Visual screenshot inspection remains outstanding.
- Payments, real email, WhatsApp/SMS provider delivery, production site behavior, production database/storage, backup/restore and external OAuth login: **not tested**.
- No pen test, legal review, provider compliance review or regulatory certification was conducted.

## 5. Production versus local evidence

This audit inspected the repository and its recorded checkpoints, not production infrastructure. It did not query production database/provider systems and did not send messages or initiate payment.

- Local Prisma schema defaults to SQLite; a PostgreSQL schema also exists. This does not prove which schema/database is deployed.
- Code allows filesystem and R2/S3 storage adapters; production bucket privacy, persistence and tenant mapping were not verified.
- Production auth requires a configured long `APP_SECRET` according to source/audit records; the actual production secret/config was not accessed.
- Razorpay/Meta/SMTP/SMS integrations are configuration-gated; no live or sandbox credentials/provider results were examined.
- Release checkpoints explicitly say no production deployment/change was made. No production parity claim is supportable from current evidence.
- Marketing browser sweep/build evidence from the previous task applied to a local preview and current working tree, not to the live domain.

## 6. Priority-wise gap analysis

### P0 — resolve before commercial use

1. Obtain and map the original requirements document; confirm scope, legal language and phase acceptance criteria.
2. The `/api/notifications` mark-read scope and Super Admin legacy database credential serialization were corrected locally on 18 December. Workspace admin actions now use membership roles. Add two-tenant API tests across every data/download endpoint.
3. Align public pricing with `src/lib/plans.ts`, signup, billing, quotas and admin entitlements from one catalog; test all limits.
4. Add DB-isolated full critical signing test, including two signers/two placements, sequential/parallel paths, duplicate/replay, expiry, hash verification and PDF-generation failure.
5. Replace signer-before-PDF non-atomic completion with recoverable transaction/outbox/state machine; prove retries cannot double-sign or lose evidence.
6. Establish accurate selfie language or a real server-verifiable liveness provider; complete explicit consent, retention, deletion and restricted-access controls for selfie/GPS.

### P1 — launch readiness

1. Complete Razorpay sandbox lifecycle, webhook replay/idempotency, renewal/cancellation/failure/refund and credit reconciliation.
2. Verify WhatsApp Business approved-template, consent, opt-out, delivery callbacks, retries and fallback with synthetic recipients; verify completed-PDF notification.
3. Validate upload parsing limits, malicious PDF/office inputs, storage privacy, file authorization and quota rollback.
4. Complete invitation acceptance/role matrix; remove default invite password and test owner/admin/member restrictions.
5. Implement privacy retention/deletion and audit export/access rules; minimize public verification PII.
6. Run accessibility, visual, route/link, auth, API authorization and failure-injection suites on a production-like staging deployment.

### P2 — operational and product maturity

1. Production persistent storage, backup/restore drill, monitoring, alerting, incident response and rollback procedures.
2. Reconcile supported PDF editor capabilities and field types with original requirement wording; test geometry across page sizes/zoom.
3. Review public copy, legal drafts, privacy/security claims and integrations availability; add only evidence-backed claims.
4. Validate analytics, self-service support/contact abuse prevention, audit exports and accessibility.

## 7. Recommended implementation roadmap

| Sequence | Deliverable | Acceptance evidence |
|---|---|---|
| 0. Source baseline | Reattach original requirements; give every clause a stable source ID; resolve whether named phases are source-defined or repository-defined. | Signed-off clause inventory and mapping to matrix rows. |
| 1. Security containment | Notification read mutation is scoped locally and unused DB credential fields were removed from Super Admin responses; review all public/admin object routes. | Automated two-tenant authorization suite, secret-masking tests, zero unscoped writes. |
| 2. Canonical commercial model | Single plan/entitlement source feeding pricing, signup, billing, quotas, admin. | Table-driven tests for each plan, pricing period, quota, credits, upgrade/downgrade. |
| 3. Signing state machine | Make signer claim, PDF build/storage, completion, audit and notification recoverable/idempotent. | Failure injection at each boundary; replay/concurrency and sequential/parallel API tests pass. |
| 4. Evidence workflow | Validate two signatures, optional GPS permission, selfie evidence semantics, PDF certificate/hash/QR. | Synthetic PDF fixtures; compare rendered output and recompute stored hash; privacy controls tested. |
| 5. Provider sandbox | Razorpay, WhatsApp, SMTP/SMS test environments with no real customer recipients. | Provider event receipts, retry, opt-in/out, duplicate-event and outage recovery records. |
| 6. Operational readiness | Persistent private storage, backup/restore, deployment settings, monitoring, incident and rollback runbooks. | Restore drill and staging smoke test with documented configuration verification. |
| 7. Website acceptance | Approve current homepage visually; run all routes, keyboard/accessibility/reduced-motion, truthful claims and responsive QA. | Reviewed screenshots at desktop/tablet/mobile and a passing accessibility/route report. |

## 8. Verification evidence and method

### Executed during this audit

- `npm run test:unit` — **passed, 12/12**, including workspace role policy, SHA-256 comparison and signer-PDF recovery helpers.
- `npm run test:security` — **passed, 5/5**.
- `npm run test:integration` — **passed** against disposable isolated SQLite; tenant-scoped records, statuses, verification flags and ledger reconciliation passed.
- `npm run test:auth` — **passed** using isolated SQLite and loopback SMTP against the prebuilt 16 Dec preview; signup, OTP recovery, revocation, tenant isolation and signed-PDF workflow passed, but current-source changes are not included in that build.
- Workspace admin actions require OWNER/ADMIN membership. Public verification recomputes the document digest and omits signer email. Signing can retry PDF generation from persisted signer evidence when the finalized signer count is behind; an additive schema field and SQL migration were added. T6 verifies recovery, stored-PDF hash verification and public email redaction against current source; actual PDF/storage fault injection and concurrent-signer recovery remain to be tested.
- Marketing browser E2E — four cases printed `ok`; the runner did not produce its final summary or exit, so command completion is inconclusive. Accessibility — three route checks printed `ok` with no serious/critical axe violations; runner did not terminate cleanly.
- `npx tsc --noEmit --incremental false` — passed after these changes. Both Prisma schemas validated on 18 Dec. The latest `npm run build` stalled during optimized compilation and was interrupted; the prior build generated 92 routes. ESLint is not installed.

Unit/helper tests do not prove broad API behavior. T4 and T6 add targeted database/API integration coverage, but they do not verify every route, provider delivery or production configuration. Node emitted module-type performance warnings; tests still passed.

### Existing repository evidence (historical; not rerun)

- `docs/RELEASE_CHECKPOINT_2026-12-16.md`: reports successful production build/type check/schema validation, unit/security tests and synthetic auth journey using isolated SQLite/loopback SMTP, plus sampled browser/auth routes. It says real Google provider and external SMTP remain unverified.
- `docs/CONTINUATION_CHECKPOINT_2026-12-15.md`: reports earlier build/type/schema/unit/security and isolated integration attempts.
- `docs/DEVELOPMENT_PROGRESS.md` and `docs/MASTER_ROADMAP.md`: record local build and marketing phases, with visual screenshot/provider/product verification limitations.
- `docs/TEST_PLAN.md`: current verification register; visual screenshot inspection and provider/live acceptance remain outstanding.
- Previous redesign task: local preview 3033 was browser-reviewed at desktop/tablet/mobile and reduced-motion/WebGL fallback paths, with a production build recorded. This report treats it strictly as local marketing evidence, not a product-workflow or production test.

No test command was run against the configured project database. Provider calls, production queries and production database mutations were not performed.

## 9. Phase completion interpretation

The phase definitions below follow the supplied requirements. They intentionally have no percentage scores because the phases overlap shared capabilities and the current traceability matrix does not assign every requirement to a single phase. Use the overall 47-row snapshot above as a coarse implementation/verification indicator, not a release score.

| Phase | Included scope | Current assessment | Evidence still needed |
|---|---|---|---|
| Phase 1 — Core Product | Website/pricing, accounts, dashboard, documents, signature workflow, tracking, audit, admin, payment | Partial; critical workflow is not launch-accepted | End-to-end signup → upload → fields → invite → sign → final PDF → audit/dashboard; tenant authorization; recurring billing sandbox. |
| Phase 2 — Advanced Verification | Selfie, GPS, device/IP, reminders, configurable verification | Partial; capture code exists, liveness is absent | Consent/denial, privacy retention, evidence integrity, provider delivery receipts and reminder idempotency. |
| Phase 3 — Business & Enterprise | Team management, reporting, APIs, Aadhaar eSign, enterprise security | Partial; organization foundations exist | Token-based invitations, API/webhook auth, role matrix and tenant tests; regulated signing requires an authorized provider and legal review. |

## 10. Final product readiness assessment

**Assessment: not ready to claim complete or production-ready against the full product scope.** The codebase contains meaningful product implementation and passing unit/security helper tests, but core workflow reliability, recurring payments, provider integration, tenant security, operational recovery and legal review are not established. The marketing redesign should be evaluated separately from SaaS product completion and provider/legal readiness.

The local working tree includes the marketing redesign, this audit and the 18 December corrections described above. No production database or customer data was accessed; no GitHub push, deployment, real payment or WhatsApp delivery was performed.

**Next required evidence:** resolve the remaining P0 findings, run isolated database-backed critical workflow tests, complete provider-sandbox checks, then verify backup/restore and staging before a separately controlled production cutover.
