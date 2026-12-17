# Standard eSignature Master Roadmap

This is an implementation roadmap, not a statement that every current feature is production-ready. Priorities reflect user harm and launch dependency. Every milestone requires type checking, a production build, targeted functional tests and a written result.

## P0 — Release safety

### P0.1 Close/contain dependency risks

- **Done in this working tree:** moved SheetJS off the stale npm 0.18.5 package to the vendor-distributed 0.20.3 release and capped spreadsheet inputs to 10 MB, 10 worksheets and 1,000 rendered rows. General template uploads are capped at 25 MB. Vendor documents 0.20.3 as the current package tarball and documents the npm package registry as stale.
- **Done in this working tree:** Prisma CLI pins vulnerable `deepmerge-ts@7.1.5` and `effect@3.21.0`. Targeted overrides to 8.0.2 and 3.22.6 preserve Prisma 6.19.3; Prisma Client generation, schema validation and production build pass with the overrides.
- **Verification:** the last successful full and production-only audits reported zero findings. A repeat run on 14 December 2026 failed because registry DNS lookup returned `ENOTFOUND`; treat the zero result as historical until rerun.
- **Acceptance:** both audits complete against current advisories and production dependency tracing is recorded before release.

### P0.2 Complete core security verification

- Verify per-tenant authorization on all read/write APIs, file downloads, template operations and admin/support views.
- Add rate limits and abuse protection for login, signup, public signer tokens, contact submissions and cron endpoints.
- Verify session expiry/revocation, passcode guessing limits, signer token expiration, secure headers, production storage isolation, backup/restore, data deletion and secret rotation.
- Rotate/revoke the bootstrap administrator password if that account exists; legacy login details were previously visible in the public login UI and are now removed from source.
- **Acceptance:** automated tenant-isolation tests cover two organizations across all object endpoints; sign-in and signer endpoints return bounded 429 responses under configured limits; storage bucket access is private; restore drill is documented.

## P1 — Finish the core signing product

- **Field builder:** currently core PDF fields exist; verify coordinates at multiple zooms and PDF page sizes. Add required checkbox, dropdown and validation fields.
- **Signing orchestration:** verify sequential/parallel routes, resend/cancel/decline/reassign and partial completion. Define a state-transition table and test invalid transitions.
- **Verification:** test selfie/GPS required, optional and denied-permission paths; establish retention and access policy for face/location data.
- **Certificate:** independently verify hash binding, signer identity attributes, event order, timestamps and QR verification response; make certificate download work for each completed document.
- **Credits and payments:** reconcile document send reservations, failures, renewals, top-ups and Razorpay replay behavior with the ledger. Never charge or grant twice for a duplicate provider event.
- **Bulk send:** define CSV limits and encoding, per-row validation, failure recovery, job progress, per-recipient credit accounting and 100+ recipient performance.
- **Acceptance:** one continuous automated test covers signup → create/upload → prepare fields → send → signer completion → PDF/certificate/QR verify; a second covers bulk request and failed dispatch rollback.

## P2 — Public website and self-service funnel

- **Done in this working tree:** core product marketing routes, enterprise and demo-request pages, integrations directory, developer/API availability pages, help center, resources index and trust center exist. Homepage has an interactive, fictional signing demo and category mega menu; contact inquiry is persisted for Super Admin review. Privacy and terms routes are clearly marked legal-review drafts. Calm-blue tokens now back the marketing styling and login/signup account entry screens.
- Next: make legal drafts reviewable, add sitemap/robots/structured data and conversion instrumentation. Distinguish available features from roadmap items.
- Add SEO metadata, social cards, structured data, sitemap/robots, analytics consent and conversion event instrumentation.
- **In progress:** `scripts/visual-qa.mjs` captures 26 routes at 7 viewport widths through local Chrome/Edge and checks overflow, blank routes, console errors, login-page credential disclosure and the mobile menu. It was not executed here because the browser host cannot reach the sandboxed server; no screenshots are claimed.
- **Phase 3.5 redesign implemented in this working tree:** public site now presents Standard Sign as an agreement workspace with a layered product hero, capability grid, connected signing journey, illustrated industry/use-case cards, accurately labeled integration ecosystem, trust and pricing presentations, and a fuller footer. This is ready for visual review; it is not yet product-owner approved.
- **Acceptance:** every header/footer link returns a purposeful page (no `#` dead ends); screenshots reviewed; keyboard and reduced-motion behavior verified; no unsupported capabilities or certification claims appear.

## P3 — Integrations and enterprise controls

- Publish a versioned, tenant-scoped REST API with OAuth/client credentials, OpenAPI docs, sandbox, idempotency, quotas and audit logs.
- Add outgoing signing webhooks with event signatures, retries, replay windows and endpoint rotation. Keep Razorpay webhooks separate from product events.
- Build Google Drive and Zoho CRM connections with least-privilege OAuth, revoke/rotate controls and sync audit.
- Add SAML/OIDC SSO, SCIM, detailed permissions, configurable retention, legal hold and organization audit exports.
- Add shared team folders, advanced template permissions, document metadata and lifecycle reporting. Consider agreement search/AI only after consent, access control, retention and data-processing review.
- **Acceptance:** integrations pass access-scope review, tenant-boundary tests, replay tests, sync failure tests and documented recovery procedures.

## P4 — Legal and regulated signature pathways

- Continue to distinguish the current standard electronic-signature workflow from UIDAI Aadhaar eSign, qualified signatures and any regulated identity proofing.
- Any Aadhaar/eSign, QES, notarization, HIPAA or regulated certification feature requires a named external provider, provider contract, regional legal review and product-specific compliance validation.
- Privacy policy, terms, retention schedule and data-processing addendum must receive qualified legal review before publication.
- **Acceptance:** no claim is published before supporting evidence and the relevant provider/legal approval are recorded.

## Reference comparison backlog

| Capability gap | Priority | Measurable acceptance criteria |
|---|---:|---|
| User-visible sign/prepare status and lifecycle actions | P1 | State machine and tests cover every supported document state and invalid transition. |
| Advanced field types and conditions | P1 | Required checkbox, dropdown, validation and conditional fields work in builder and portal with PDF output verification. |
| Public API, OAuth, SDK, webhooks | P3 | OpenAPI, sandbox, signed webhook retries and tenant-scoped credential tests ship together. |
| CRM/cloud-drive integrations | P3 | First integrations complete authorized OAuth, sync both directions where promised, and expose revoke/error recovery. |
| SSO/SCIM and policy controls | P3 | IdP login, provisioning and group mapping pass organization-isolation and offboarding tests. |
| Agreement analytics/search/automation | P3 | Search index respects permissions, retention and deletion; reported metrics reconcile to events. |
| Aadhaar/QES/regulated identity | P4 | External partner, legal approval and independent assurance recorded before release. |

## Progress ledger

| Milestone | Status |
|---|---|
| Initial repository/build/security baseline | Initial pass completed. Last successful audits reported zero findings; the latest rerun is blocked by registry DNS. Tenant authorization and abuse-control review remain outstanding; see `SECURITY_AUDIT.md`. |
| Competitor and design research | Completed initial research; feature matrix records evidence and gaps. |
| Premium marketing shell and homepage | Marketing route set and interactive homepage implemented; awaiting screenshot-based visual review. |
| Calm-blue tokens, account-entry branding and screenshot runner | Implemented; screenshot execution and responsive visual review await running the script on the local browser host. |
| Phase 3.5 premium public website redesign | Implemented in working tree; awaiting captured and inspected screenshots and product-owner review. |
| Phase A creative refresh (Dec 14, 2026) | R3F agreement hero, CSS fallback selection, product editorial sections, Figma hero direction and core tokens added. Build, TypeScript, Prisma validation and diff checks passed. App screenshots remain blocked by loopback isolation; lint/test scripts are unconfigured. Yeloline reference could not be fetched. |
| Product feature and security verification | Partial; route/code inventory only, end-to-end checks outstanding. |
| API/integration/enterprise backlog | Public API, OAuth and CRM/cloud-drive integrations remain roadmap items; availability pages explain current limitations. |
