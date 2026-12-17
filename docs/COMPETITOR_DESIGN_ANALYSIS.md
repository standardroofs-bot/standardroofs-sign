# Competitor Design Analysis

**Reviewed:** 14 December 2026. This is a directional critique, not a request to imitate competitor copy or assets.

## What the references do well

- **SignNow:** organizes a broad catalog around understandable top-level groups: Features, Solutions, Integrations, Developers and Pricing. Its API documentation has a clear getting-started path and explains concrete jobs such as embedded signing, sending from an app, branding, document generation, SDKs and webhooks. The public product pages put capabilities and routes in the navigation instead of hiding them behind a generic “Learn more.”
- **DocuSign:** separates eSignature from its larger agreement-management story, presents a plan comparison and makes enterprise capabilities (organization management, SSO, APIs, workflow and integrations) easy to discover. The India landing page emphasizes use cases, trust and connected tools.
- **Stripe:** uses product-specific demonstrations and strong hierarchy so visitors can understand a complex product before reading every detail. Its navigation groups products, solutions, developers and resources.
- **Linear:** makes the actual interface part of the hero, favors a restrained type scale and uses concise product language. Its product preview communicates more than a stock illustration would.
- **Vercel:** groups multiple products and platform capabilities in a structured menu and gives developers, enterprise buyers and general visitors distinct next steps.

## Design choices for Standard eSignature

The memorable device is a fictional document that visibly advances from a WhatsApp request to a signer action and then a certificate record. It reflects Standard’s real product proposition and avoids copied logos, screenshots, customer claims or competitor slogans.

- **Color:** deep navy `#0F2445`, blue `#2563EB`, hover blue `#1D4ED8`, calm wash `#EFF6FF`, sky surface `#DBEAFE`, white `#FFFFFF`, neutral `#F8FAFC`, line `#E2E8F0`, body `#475569`. Green is reserved for success states. Orange is excluded from the marketing shell.
- **Type:** Inter where available, then Segoe UI Variable / Segoe UI / system sans. Use compact, clear labels and larger editorial headings with restrained tracking; avoid all-caps ornament and repeated eyebrow labels.
- **Layout:** 1) left-aligned headline + fictional request card, 2) split interactive signing demonstration, 3) horizontal sequence, 4) unboxed capability rows, 5) industry index, 6) channel list, 7) proof section, 8) pricing teaser, 9) FAQ and conversion. This gives the product simulation one visual focal point without repeating identical cards.
- **Navigation:** Product, Solutions and Resources mega menus point only at live routes or real anchors. Account entry remains visible. On mobile use a simple, keyboard-operable disclosure list.
- **Motion:** stage changes happen only after a visitor selects a demo step. Reduced-motion preferences disable transitions. No automatic scroll animation is required to understand the page.
- **Trust language:** describe the code’s actual cryptographic and audit behavior. Do not imply ISO/SOC certifications, Aadhaar verification, qualified signatures, or legal outcomes that the product does not have.

## Initial implementation critique

The earlier public home was an information page with one small workflow panel and repeated icon cards. It was responsive but did not show what the product looked like in use, and the navigation lacked category structure. The homepage work replaces the center of gravity with a document-and-proof simulation and a categorized mega menu. Final visual review still needs screenshots at 390, 768, 1280, 1440 and 1920 pixels and keyboard testing.

## Public research sources

- [SignNow homepage](https://www.signnow.com/), [SignNow feature/API catalog](https://www.signnow.com/developers/features), [SignNow pricing](https://www.signnow.com/features/signnow-plans-and-pricing), [SignNow API getting started](https://docs.signnow.com/docs/welcome).
- [DocuSign India homepage](https://www.docusign.com/en-in), [DocuSign eSignature plans and comparison](https://ecom.docusign.com/plans-and-pricing/esignature), [DocuSign developer portal](https://developers.docusign.com/).
- [Stripe](https://stripe.com/), [Linear](https://linear.app/), [Vercel](https://vercel.com/).
# Phase 3 reference review — 14 December 2026

This is a source and page-structure review, not a screenshot-based comparison of the Standard Sign app. Competitor pages were checked again against their public pages; local screenshot capture remains blocked by the split browser/command loopback environment.

## Current reference cues

- [SignNow](https://www.signnow.com/) groups product, solutions, integrations, security and developer content in a deep category navigation. Its [developer features page](https://www.signnow.com/developers/features) foregrounds concrete API operations such as templates, bulk send and programmatic document generation. Standard Sign should continue to map each such claim to implemented routes and code before advertising it.
- [DocuSign India](https://www.docusign.com/en-in) pairs a direct signup path with industry/use-case discovery, eSignature, trust/security and integration content. Its [developer portal](https://developers.docusign.com/) exposes distinct APIs, SDKs, web forms, workflow and MCP areas. Standard Sign's current developer page appropriately describes its API as unavailable instead of implying parity.
- [Stripe](https://stripe.com/) uses short product/solution/resource navigation and makes the product legible through financial interface previews. The useful Standard Sign translation is a product-first visual explanation, not Stripe's gradient or palette.
- [Linear](https://linear.app/) places real workspace UI directly into the first page story and uses a restrained set of high-signal actions. Standard Sign's fictional signing preview supports this direction, but it is a CSS-built demo, not a screenshot of the production editor.
- [Vercel](https://vercel.com/) organizes a broad platform into explicit product, tooling, resource and build categories, with clear enterprise and pricing destinations. The Standard Sign mega menu is smaller and intentionally limited to its current product surface.

## Implemented response and known mismatch

- Calm blue, sky, white, navy and neutral values are now centralized in CSS/Tailwind tokens and used by the marketing shell, account-entry screens and primary signing/editor/template actions. Error and destructive states retain semantic red; amber remains for warnings.
- The home page keeps a two-column promise + product-preview hero, three clear conversion paths, a three-state interactive signing demonstration, workflow rail, industry links, channel availability, security explanation, pricing teaser and FAQs. It does not use fake customer logos, testimonials or certifications.
- Navigation routes point to existing public pages. The developer/integrations pages state that external API and OAuth connectors are not available yet. Privacy/terms remain legal-review drafts.
- The main quality gap is visual evidence: the CSS-made preview is not the real dashboard/editor/signing interface, and no desktop/mobile screenshot review has been completed. Do not claim visual parity or release-quality responsive behavior until `docs/VISUAL_QA.md` has been run and its screenshots reviewed.

## Phase A visual update — 14 December 2026

I re-opened the official [SignNow homepage](https://www.signnow.com/) and [DocuSign homepage](https://www.docusign.com/). The visible SignNow navigation groups features, solutions, integrations, developer content and pricing; its hero describes the end-to-end document action (sign, send, track, store). DocuSign separates products, use cases, departments, industries, integrations, developer resources and trust. These patterns support clear discovery by visitor intent, not a single feature-heavy top-level pitch. [Yeloline Construction](https://www.yelolineconstruction.com/) could not be retrieved by the available web reader; no visual findings are attributed to it.

The updated homepage moves to an agreement-platform promise and adds an original Three.js/R3F document scene. The 3D paper, pen and drawn signature sit beside accessible HTML copy and conversion actions. A CSS document fallback is selected on small viewports, reduced-motion preference and WebGL unavailability. Product storytelling now also includes an editor preview, workspace record preview and department workflow index. The Figma direction and core tokens are in [Standard Sign — Creative Direction](https://www.figma.com/design/Ck1VUtCfLuBnxokwW386QD). The first Figma screenshot revealed a heading/description collision; that artifact needs a final correction before design sign-off.

This is an original interpretation of product-led demonstration and categorized navigation, not a copy of competitor assets. Website inspection was source/navigation review; local browser screenshot QA remains required before declaring the implementation visually complete.
