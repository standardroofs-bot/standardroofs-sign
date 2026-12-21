# Standard Sign Design System

## Brand

Use a calm, businesslike blue identity across the public site and account entry screens. Blue communicates the primary action; navy anchors headers and important product surfaces; green is reserved for successful or verified states. Red is reserved for errors. Do not use orange as a brand accent.

## Tokens

The source of truth is `src/app/globals.css`, shared by the App Router. Tailwind v4 utilities map to these CSS theme tokens through `@theme inline`.

| Role | Token | Value | Usage |
|---|---|---|---|
| Primary | `--blue` / `brand-600` | `#2563EB` | Primary actions, selected states |
| Primary hover | `--blue-dark` / `brand-700` | `#1D4ED8` | Hover and active actions |
| Deep blue | `--blue-deep` / `brand-800` | `#1E40AF` | Emphasis on light surfaces |
| Calm background | `--blue-calm` / `brand-50` | `#EFF6FF` | Soft callouts and selected states |
| Sky surface | `--blue-sky` / `brand-100` | `#DBEAFE` | Chips and supporting surfaces |
| Heading | `--ink` / `ink` | `#0F172A` | Main text and headings |
| Body | `--muted` / `body` | `#475569` | Paragraphs and supporting text |
| White | `--paper` | `#FFFFFF` | Cards and main canvas |
| Alternate surface | `--wash` / `surface` | `#F8FAFC` | Page bands and input backgrounds |
| Border | `--line` / `divider` | `#E2E8F0` | Dividers, fields, card edges |
| Deep navy | `--navy` / `navy-950` | `#0F274A` | Dark product chrome |

## Phase 3.5 website direction

The public site positions Standard Sign as an agreement workspace: create, send, sign and manage. WhatsApp remains a configured delivery channel and differentiator, rather than the whole product story.

The visual character is calm blue, document-led and operational. A soft blue field grid and layered fictional workspace make the homepage hero distinctive. Document previews use original CSS compositions and synthetic names; industry art uses document and fieldwork motifs drawn in CSS instead of generic or unlicensed stock photos. Selected navy sections add contrast, with white and mist-blue sections carrying the rest of the page.

| Phase 3.5 role | Value |
|---|---|
| Primary | `#2563EB` |
| Hover | `#1D4ED8` |
| Deep blue | `#1746A2` |
| Enterprise navy | `#0B1F41` |
| Calm surface | `#EAF3FF` |
| Soft sky | `#D6E8FF` |
| Main text | `#0F172A` |
| Body text | `#52637A` |
| Border | `#DCE6F2` |

Hero, interior-page, quick-action, product, workflow, industry, integration, trust, pricing and footer sections use different layouts while sharing these tokens. Interactive components remain keyboard operable, show focus indicators, and reduce transitions for users who prefer reduced motion. Pricing copy preserves current INR tiers. Integration statuses distinguish the available workspace, configured delivery channels and planned connectors.

## Phase A creative direction

The lead story is **“Make every agreement effortless.”** A custom agreement scene adds controlled depth to the first viewport: a paper document, a pen and a drawn signature, with a signer status card. Keep scene copy, status meaning and CTAs in accessible HTML. Use the static paper composition at mobile sizes, when WebGL is missing, and whenever reduced motion is requested. Do not make the 3D renderer responsible for essential navigation or product instructions.

The landing page uses editorial product views between capability summaries: a signing demo, field-placement preview, agreement library preview, workflow rail, channel availability map, industry index and department index. Keep fictional names and mark each interface as a preview. State current delivery/integration setup requirements; label roadmap features plainly.

### Motion and 3D constraints

- Interactions should settle within a short ease-out; signature drawing may loop slowly only while the hero is in view.
- Pointer motion is deliberately low amplitude and must not move CTA or body text.
- Respect `prefers-reduced-motion`, disable scene animation on mobile/low-power devices, and cap device pixel ratio.
- Avoid scroll hijacking, continuous page-wide parallax, flashing and auto-playing narrative transitions.
- See [3D Asset Guide](3D_ASSET_GUIDE.md) and [Motion Design Guide](MOTION_DESIGN_GUIDE.md).

## Typography and spacing

- Use the `--font-sans` stack: Inter when present, then the platform UI font stack.
- Prefer sentence case, short descriptive headings and one clear primary action per section.
- Use comfortable paragraph line-height (1.6–1.8) and avoid text smaller than 12px on public pages except metadata and captions.
- Marketing content is constrained by `.site-container`; product areas should use consistent 4/8px spacing increments and visible focus rings.

## Interaction and accessibility

- All actions need visible hover, focus and disabled states. Keyboard focus uses a 3px blue outline.
- Maintain WCAG AA contrast for normal text; use white text on the primary blue only after verifying contrast in rendered states.
- Respect reduced-motion preferences. Do not animate layout changes in a way that blocks signing or form completion.
- Mobile navigation exposes its open state with `aria-expanded`, has a bounded viewport height and scrolls independently.
- Use semantic headings, labeled controls, readable error messages and status text that does not rely on color alone.

## Quality baseline

Run `npm run visual:qa` with the development server at `http://127.0.0.1:3030` to capture route/viewport screenshots and a JSON report. This runner uses Chrome or Edge's DevTools Protocol and Node's built-in `WebSocket`; it adds no browser dependency. It covers public pages and guarded product routes at widths 360, 390, 768, 1024, 1280, 1440 and 1920. Protected pages need a deliberately provisioned local test account for authenticated visual review; the script does not seed or use real customer accounts.
