# Local visual QA

## Phase A attempt — 14 December 2026

- Figma direction screenshot inspected at 1440 × 980; initial heading overlap and completion-card overlap were corrected and the second screenshot was visually clean. See [the editable Figma direction](https://www.figma.com/design/Ck1VUtCfLuBnxokwW386QD).
- App screenshot capture was attempted against the fresh local Next.js server on port 3032. The browser tools timed out because their loopback is isolated from the command runner; port 3030 was already occupied by a stale server returning HTTP 500. No app screenshot or visual pass is claimed from this attempt.
- Repeat on the same machine/network namespace as Chrome: start `npm run dev -- --hostname 127.0.0.1 --port 3030`, then run `npm run visual:qa` and inspect the homepage desktop/mobile screenshots, nav, editor/demo, pricing and console report. Also test reduced motion, 320px width and WebGL disabled.

The Codex command runner and desktop browser use separate loopback network namespaces in this environment. A server that starts inside one may not be reachable from the other. This workflow keeps both the dev server and Chrome on the same machine and binds the app only to IPv4 loopback.

## Run on the computer with Chrome or Edge

Open a PowerShell terminal in `E:\standardroofs-sign` and start the local app:

```powershell
npm run dev -- --hostname 127.0.0.1 --port 3030
```

In a second terminal at the same project path, run the screenshot suite:

```powershell
npm run visual:qa
```

To select a different local URL or output directory:

```powershell
$env:VISUAL_QA_BASE_URL = "http://127.0.0.1:3030"
$env:VISUAL_QA_OUTPUT_DIR = "artifacts/visual-qa"
npm run visual:qa
```

The script finds Chrome/Edge in standard install locations or on `PATH`; set `$env:CHROME_PATH` if it is installed elsewhere. It uses a temporary isolated browser profile, launches headless Chrome/Edge, and uses Node's built-in `WebSocket` for DevTools Protocol. It does not add dependencies or expose the server to the LAN.

## Coverage and output

The script captures the first viewport for 26 routes at 360, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels. It also captures full-page home screenshots at 390 and 1280px, ten major desktop homepage section screenshots, an open mobile-nav screenshot at 390px, and checks the required homepage CTA destinations. It records route title/heading, HTTP document status where observed, final URL, horizontal overflow, empty pages, login redirects for guarded pages, known bootstrap credential disclosure, mobile menu state and browser console errors.

Files are written to `artifacts/visual-qa/`:

- `{route}--{width}.png` viewport screenshots
- `home--390-full.png` and `home--1280-full.png` full-page screenshots
- `home-section--{section}--1280.png` screenshots of each major homepage section
- `home--mobile-menu--390.png` expanded mobile menu
- `report.json` route, overflow and console findings

Dashboard, editor, settings, template and signer routes are opened without submitting credentials or altering product data. If they require authentication, the report records the login redirect. Review those surfaces manually with a disposable local test account; do not use customer credentials or customer documents for QA.
