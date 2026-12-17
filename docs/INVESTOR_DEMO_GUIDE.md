# Standard Sign investor demonstration guide

**Demonstration environment:** local only. Start the built application from `E:\standardroofs-sign` after the current tree has been built:

```powershell
npm run build
npm run start -- --hostname 127.0.0.1 --port 3032
```

- Public website: `http://localhost:3032`
- Application: `http://localhost:3032/login`
- Signing portal: open the signer link created by a demonstration request; do not reuse a customer link.

No demo email, password, or secret is embedded in this guide. Create or use a fictional local account using `/signup`. For an existing local DB, have the account owner sign in before rehearsal. Do not use production or customer credentials.

## Suggested 8-minute sequence

1. **Position the product (45 sec):** show homepage hero and animated signing visualization. State that the 3D agreement view and the interactive staged demo are illustrative product storytelling.
2. **Show the business model (45 sec):** open `/pricing`; show Personal Free (10 docs, ₹0), Standard (100 docs, ₹1,500/month), contact tiers and the plan comparison. Explain top-up is a contact inquiry, not self-serve checkout.
3. **Show product pathways (60 sec):** use Product and Solutions mega menus. Open `/products/electronic-signatures`, `/products/document-editor`, `/industries/construction` and `/teams/hr`.
4. **Show integrations honestly (45 sec):** open `/integrations`. WhatsApp and email are configuration-dependent. CRM, cloud storage, chat, automation and Stripe entries are marked planned. Razorpay requires sandbox/provider verification before live billing.
5. **Show the workspace (90 sec):** log in to a fictional local account and review dashboard credit balance, document list and status. Avoid creating a request until a synthetic PDF and non-routable test recipients are ready.
6. **Prepare a synthetic request (90 sec):** upload a blank, fictional sample agreement; add one test signer with `example.test` email and a reserved non-routable number; place fields; show selfie/GPS toggles and signer order. Do not click send if provider channels could reach a real recipient.
7. **Show signer experience (60 sec):** use only a locally created link and same-browser local flow. Open `/s/[token]`, demonstrate the phone layout, consent prompts and signature UI; do not submit evidence that would be retained in the local DB unless the owner has prepared the synthetic fixture.
8. **Show the record (45 sec):** if a synthetic request has safely completed, inspect its status and audit history and download the local signed PDF/certificate. Otherwise use the interactive homepage Signing Demonstration and explain that the live end-to-end fixture was not prepared.
9. **Close on roadmap (30 sec):** `/developers`, `/enterprise` and `/trust` state API, SSO, CRM and certification boundaries. Do not claim those roadmap items are available.

## Verified in source versus operationally verified

- **Build verified:** Next.js production compilation/page generation passed in this workspace. This is not a provider integration test.
- **Source-present:** authenticated dashboard and request flow, PDF field placement, WhatsApp/email dispatch configuration, signer portal, request states, audit records, SHA-256 fields and PDF generation. These require a safe local walkthrough before being described as end-to-end verified.
- **Public demo verified:** the homepage interactive Signing Demonstration is illustrative; its stages are not connected to a database request.
- **Configuration dependent:** WhatsApp Business and SMTP/email delivery.
- **Not verified as production-ready:** live Razorpay billing, high-volume bulk sends, provider delivery receipts, production storage, liveness identity verification, and compliance certification.
- **Roadmap:** public API, OAuth, SDK, outgoing signed webhooks, SSO/SCIM, CRM/cloud integrations, public web forms, advanced retention and self-service credit top-ups.

## Safe sample document

Use a newly created, plainly marked `DEMO — NOT A REAL AGREEMENT` PDF containing fictional company and signer details only. Never use actual customer contracts, identity documents, selfie images or GPS coordinates. Prefer local/inert delivery. Verify all recipient channels before any send action.

## Backup demonstration

If login, database, provider setup or local Chrome is unavailable, present the public site, pricing, route pages, mega menus and three-stage interactive homepage demo. Clearly call the signing preview illustrative, then explain the real application flow from source and the unverified steps. Do not simulate a successful send, payment or completion.

## Known limits

- Chrome screenshot automation may be blocked by the runner/browser loopback boundary or missing browser binary. In that case open `http://localhost:3032` in Chrome on the same machine where the server was started.
- Prisma isolated integration test creation and ESLint installation are documented as blocked; neither is a reason to make claims about live workflow reliability.
- Privacy and terms routes are legal drafts and require counsel review before production use.
