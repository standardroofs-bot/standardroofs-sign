# Commercial readiness

**Updated:** 14 December 2026. This is a readiness record, not a launch approval.

## Current assessment

**Status: Not commercially ready.** Marketing copy and pricing are not proof that corresponding billing entitlements, provider connections, operational support or regulatory controls are live.

| Gate | Current evidence | State | Acceptance criteria |
|---|---|---|---|
| Public pricing | `/pricing` contains the required five INR credit tiers, monthly/yearly selection and contact top-up guidance. Its renderer was found blank by Playwright and has been restored; browser rerun pending. | Partial | E2E verifies every plan, allowance, price and billing toggle. |
| Credit ledger | `Organization.creditBalance`, `CreditTransaction`, conditional updateMany reservation and refund records exist. | Partial | Isolated DB tests prove no overdraw, no duplicate charge, exact ledger reconciliation for send failure, renewals and top-ups. |
| Plan enforcement | `src/lib/plans.ts` still declares legacy FREE/PRO/ENTERPRISE/PRIVATE_VAULT tiers and old prices/limits. It does not match the public Personal Free/Standard/Business/Business Pro/Enterprise catalog. | Broken / P0 | One normalized entitlement catalog feeds marketing, signup, billing, API enforcement and admin UI; no stale prices/features. |
| Subscription billing | Razorpay create-subscription and webhook routes exist; local source review is not a payment test. | Untested | Razorpay sandbox verifies signature, order lifecycle, renewal, duplicate event idempotency, failure, cancellation and ledger results. |
| Top-up purchases | Public page offers a contact path only; automated top-up checkout was not found. | Deferred | Implement authorized sandbox purchase, idempotency, invoice/tax treatment and ledger reconciliation before self-serve marketing. |
| WhatsApp / email | Configurable dispatch and reminder code exists; no provider sandbox result or delivery receipt evidence. | Requires external service | Test opt-in, template compliance, credential isolation, retries, provider failure and delivery callbacks. |
| Enterprise workspace | Organization and membership models plus role fields exist; invitation, audit, permission and support flows are not comprehensively verified. | Partial | Test invite lifecycle, role matrix, tenant isolation, suspension, owner change and audit exports. |
| Contact inquiries | API/model and a Super Admin view endpoint exist. | Untested | Test validation/rate limiting, persistence, authorization and Super Admin-only retrieval in isolated DB. |
| Signing evidence and legal claims | Certificate/hash/selfie/GPS code paths exist with a visible Aadhaar eSign limitation. | Partial | Verify final PDF/certificate binding, consent/retention, event chain, legal text and Indian counsel review. |
| Security and operations | Session secret enforcement and webhook signature checks were hardened; comprehensive pen test, backups, restore, retention and incident runbooks are absent. | Partial | Complete security tests, deployment review, recovery drill, monitoring and support escalation procedures. |

## Pricing catalog requirement

Keep the approved catalog: Personal Free, 10 documents, ₹0; Standard, 100 documents, ₹1,500/month; Business, 500, Contact/Custom and “Coming Soon / Contact Sales”; Business Pro, 1,000, Contact/Custom; Enterprise, custom limit and custom pricing. Yearly Standard billing is currently displayed as ₹18,000 paid annually. Align internal entitlements and Razorpay plans before accepting paid subscriptions. Do not use legacy price labels from `src/lib/plans.ts` in customer-facing or billing decisions.

## Launch decision

Do not enable live billing, production sends or a commercial-readiness claim until every P0 gate in [the test plan](TEST_PLAN.md), the pricing/entitlement reconciliation above, the visual/browser review and legal/provider review are complete. No production or live-provider action was taken in this work.
