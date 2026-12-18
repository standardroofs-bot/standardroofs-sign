import { spawnSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const qaPort = Number(process.env.VISUAL_QA_PORT || 3046);
const baseUrl = (process.env.VISUAL_QA_BASE_URL || `http://127.0.0.1:${process.env.VISUAL_QA_AUTOSTART === "1" ? qaPort : 3030}`).replace(/\/$/, "");
const outputDir = path.resolve(process.env.VISUAL_QA_OUTPUT_DIR || "artifacts/visual-qa");
const widths = [360, 390, 768, 1024, 1280, 1440, 1920];
const responsiveRoutes = new Set([
  "/", "/features", "/pricing", "/solutions", "/contact", "/integrations",
  "/integrations/whatsapp-business", "/products/electronic-signatures",
  "/industries/construction", "/teams/hr", "/resources", "/developers",
  "/login", "/signup", "/forgot-password",
]);
const height = Number(process.env.VISUAL_QA_HEIGHT || 1000);
const settleMs = Number(process.env.VISUAL_QA_SETTLE_MS || 850);
const routeStart = Math.max(0, Number(process.env.VISUAL_QA_ROUTE_START || 0));
const routeLimit = Math.max(1, Number(process.env.VISUAL_QA_ROUTE_LIMIT || 10000));
const routes = [
  "/", "/features", "/how-it-works", "/pricing", "/solutions", "/security",
  "/integrations", "/enterprise", "/developers", "/api-docs", "/help",
  "/resources", "/trust", "/contact", "/request-demo", "/about", "/privacy",
  "/terms", "/login", "/signup", "/dashboard", "/requests/new", "/templates",
  "/editor", "/settings", "/forgot-password", "/verify",
  // Dynamic marketing catalog routes are listed explicitly so the sweep covers
  // each generated page rather than treating one sample as representative.
  ...[
    "electronic-signatures", "request-signatures", "document-editor", "document-management",
    "templates", "bulk-sending", "web-forms", "pdf-tools", "agreement-automation",
    "agreement-management", "mobile-signing", "whatsapp-signing",
  ].map((slug) => `/products/${slug}`),
  ...[
    "construction", "real-estate", "manufacturing", "healthcare", "education", "finance",
    "technology", "professional-services",
  ].map((slug) => `/industries/${slug}`),
  ...[
    "small-business", "sales", "hr", "legal", "finance", "procurement", "operations", "enterprise",
  ].map((slug) => `/teams/${slug}`),
  ...[
    "whatsapp-business", "email-smtp", "razorpay", "zoho-crm", "salesforce", "hubspot",
    "google-drive", "microsoft-365-onedrive", "dropbox", "slack", "microsoft-teams",
    "zapier-make-n8n", "stripe",
  ].map((slug) => `/integrations/${slug}`),
];
const selectedRoutes = routes.slice(routeStart, routeStart + routeLimit);

let previewServer;
if (process.env.VISUAL_QA_AUTOSTART === "1") {
  console.log(`Starting the production preview on ${baseUrl}...`);
  previewServer = spawn(process.execPath, [path.resolve("node_modules/next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", String(qaPort)], {
    stdio: "ignore", windowsHide: true,
    env: { ...process.env, NEXT_DIST_DIR: process.env.NEXT_DIST_DIR || ".next" },
  });
  process.on("exit", () => { if (previewServer && previewServer.exitCode === null) previewServer.kill(); });
}

let check = null;
for (let attempt = 0; attempt < (previewServer ? 80 : 1); attempt++) {
  check = await fetch(`${baseUrl}/`, { signal: AbortSignal.timeout(2500) }).catch(() => null);
  if (check) break;
  if (previewServer?.exitCode !== null) break;
  await delay(250);
}
if (!check) {
  previewServer?.kill();
  console.error(`Cannot reach ${baseUrl}. Start the app in a second terminal with:`);
  console.error("  npm run dev -- --hostname 127.0.0.1 --port 3030");
  process.exit(1);
}
console.log(`Production preview is responding at ${baseUrl}.`);

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Google/Chrome/Application/chrome.exe"),
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, "Google/Chrome/Application/chrome.exe"),
    process.env["ProgramFiles(x86)"] && path.join(process.env["ProgramFiles(x86)"], "Microsoft/Edge/Application/msedge.exe"),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const candidate of candidates) if (existsSync(candidate)) return candidate;
  const command = process.platform === "win32" ? "where.exe" : "which";
  for (const name of ["chrome", "chrome.exe", "msedge", "chromium", "google-chrome"]) {
    const result = spawnSync(command, [name], { encoding: "utf8", windowsHide: true });
    const found = result.status === 0 ? result.stdout.trim().split(/\r?\n/)[0] : "";
    if (found && existsSync(found)) return found;
  }
  return null;
}

const browserPath = findBrowser();
if (!browserPath) {
  console.error("Chrome or Edge was not found. Set CHROME_PATH to its executable and rerun.");
  process.exit(1);
}
console.log(`Launching browser: ${browserPath}`);

mkdirSync(outputDir, { recursive: true });
const profileDir = path.join(tmpdir(), `standard-sign-visual-qa-${process.pid}`);
const chrome = spawn(browserPath, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--remote-debugging-port=0", `--user-data-dir=${profileDir}`, "about:blank",
], { stdio: "ignore", windowsHide: true });

let devtoolsPort;
for (let attempt = 0; attempt < 80; attempt++) {
  const activePorts = await readdir(profileDir).then(async (files) =>
    files.includes("DevToolsActivePort") ? readFile(path.join(profileDir, "DevToolsActivePort"), "utf8") : null
  ).catch(() => null);
  if (activePorts) {
    devtoolsPort = Number(activePorts.split(/\r?\n/)[0]);
    break;
  }
  if (chrome.exitCode !== null) throw new Error(`Browser exited early with code ${chrome.exitCode}`);
  await delay(250);
}
if (!devtoolsPort) throw new Error("Chrome remote debugging did not become ready.");
console.log(`Browser DevTools is ready on port ${devtoolsPort}.`);

let targetResponse = await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`);
let targets = await targetResponse.json();
let pageTarget = targets.find((target) => target.type === "page");
if (!pageTarget) {
  await fetch(`http://127.0.0.1:${devtoolsPort}/json/new?about:blank`, { method: "PUT" });
  targets = await (await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`)).json();
  pageTarget = targets.find((target) => target.type === "page");
}
if (!pageTarget?.webSocketDebuggerUrl) throw new Error("Could not open a Chrome page target.");

const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});

let nextId = 0;
const pending = new Map();
const loadWaiters = [];
const errors = [];
const documentResponses = new Map();
ws.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  }
  if (message.method === "Page.loadEventFired") loadWaiters.shift()?.();
  if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails?.text || "Runtime exception");
  if (message.method === "Log.entryAdded" && ["error", "warning"].includes(message.params.entry.level)) {
    errors.push(message.params.entry.text);
  }
  if (message.method === "Network.responseReceived" && message.params.type === "Document") {
    documentResponses.set(new URL(message.params.response.url).pathname, message.params.response.status);
  }
});

function cdp(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

function waitForLoad(timeout = 15000) {
  return new Promise((resolve) => {
    const onLoad = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      const index = loadWaiters.indexOf(onLoad);
      if (index >= 0) loadWaiters.splice(index, 1);
      resolve();
    }, timeout);
    loadWaiters.push(onLoad);
  });
}

await cdp("Page.enable");
await cdp("Runtime.enable");
await cdp("Network.enable");
await cdp("Log.enable");
const results = [];

for (const route of selectedRoutes) {
  for (const width of (responsiveRoutes.has(route) ? widths : [1280])) {
    await cdp("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor: 1, mobile: width < 768,
    });
    const load = waitForLoad();
    await cdp("Page.navigate", { url: `${baseUrl}${route}` });
    await load;
    await delay(settleMs);
    const inspected = await cdp("Runtime.evaluate", {
      expression: `({title:document.title,url:location.href,heading:document.querySelector('h1')?.innerText||'',textLength:document.body?.innerText?.trim().length||0,scrollWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,bootstrapCredentialCopy:/Initial Admin Login:/i.test(document.body?.innerText||'')})`,
      returnByValue: true,
    });
    const page = inspected.result?.value || {};
    const screenshot = await cdp("Page.captureScreenshot", { format: "png", fromSurface: true });
    const routeName = route === "/" ? "home" : route.slice(1).replaceAll("/", "-").replace(/[^a-z0-9-]/gi, "-");
    const file = `${routeName}--${width}.png`;
    writeFileSync(path.join(outputDir, file), Buffer.from(screenshot.data, "base64"));
    if (route === "/" && [390, 1280].includes(width)) {
      const layout = await cdp("Page.getLayoutMetrics");
      const full = await cdp("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width: layout.cssContentSize.width, height: layout.cssContentSize.height, scale: 1 },
      });
      writeFileSync(path.join(outputDir, `home--${width}-full.png`), Buffer.from(full.data, "base64"));
    }
    if (route === "/" && width === 1280) {
      const sections = await cdp("Runtime.evaluate", {
        expression: `Array.from(document.querySelectorAll('.v3-hero,.v3-tour,.v3-capabilities,.v3-workflow,.v3-solutions,.v3-integrations,.v3-trust-note,.v3-pricing,.v3-last-call')).map((node)=>({name:node.className.split(/\\s+/)[0],x:0,y:node.getBoundingClientRect().top+scrollY,width:document.documentElement.clientWidth,height:node.getBoundingClientRect().height}))`,
        returnByValue: true,
      });
      for (const section of sections.result?.value || []) {
        const image = await cdp("Page.captureScreenshot", {
          format: "png", fromSurface: true, captureBeyondViewport: true,
          clip: { x: section.x, y: section.y, width: section.width, height: section.height, scale: 1 },
        });
        writeFileSync(path.join(outputDir, `home-section--${section.name}--1280.png`), Buffer.from(image.data, "base64"));
      }
    }
    results.push({ route, width, file, ...page, documentStatus: documentResponses.get(new URL(page.url || `${baseUrl}${route}`).pathname) ?? null, horizontalOverflow: (page.scrollWidth || 0) > (page.viewportWidth || width) + 1 });
  }
}

await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height, deviceScaleFactor: 1, mobile: true });
await cdp("Emulation.setEmulatedMedia", { features: [] });
await cdp("Page.navigate", { url: `${baseUrl}/` });
await delay(settleMs);
const mobileToggle = await cdp("Runtime.evaluate", {
  expression: `(()=>{const button=document.querySelector('button[aria-label="Open navigation"]');if(!button)return false;button.click();return true})()`,
  returnByValue: true,
});
await delay(180);
const mobileMenu = await cdp("Runtime.evaluate", {
  expression: `(()=>{const button=document.querySelector('button[aria-label="Open navigation"]');const nav=document.querySelector('.v3-mobile-menu');return {found:!!button,expanded:button?.getAttribute('aria-expanded'),visible:!!nav&&getComputedStyle(nav).display!=='none',links:nav?.querySelectorAll('a').length||0}})()`,
  returnByValue: true,
});
const menuResult = mobileMenu.result?.value || {};
if (mobileToggle.result?.value && menuResult.found && menuResult.expanded === "true" && menuResult.visible) {
  await delay(150);
  const menuShot = await cdp("Page.captureScreenshot", { format: "png", fromSurface: true });
  writeFileSync(path.join(outputDir, "home--mobile-menu--390.png"), Buffer.from(menuShot.data, "base64"));
}

const actionCheck = await cdp("Runtime.evaluate", {
  expression: `Array.from(new Set(Array.from(document.querySelectorAll('a[href="/signup"],a[href="/login"],a[href="/pricing"],a[href="/request-demo"]')).map((link)=>link.getAttribute('href')).filter(Boolean)))`,
  returnByValue: true,
});
const actionDestinations = actionCheck.result?.value || [];
const requiredActions = ["/signup", "/login", "/pricing", "/request-demo"];

const report = {
  baseUrl,
  capturedAt: new Date().toISOString(),
  browser: path.basename(browserPath),
  widths,
  responsiveRouteTemplates: [...responsiveRoutes],
  routeCoverage: { start: routeStart, count: selectedRoutes.length, total: routes.length },
  routes: results,
  mobileMenu: menuResult,
  motionFallbacks: await (async () => {
    await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height, deviceScaleFactor: 1, mobile: false });
    await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await cdp("Page.navigate", { url: `${baseUrl}/` });
    await delay(settleMs);
    const reducedResult = await cdp("Runtime.evaluate", {
      expression: `({reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,fallbackVisible:!!document.querySelector('.v3-fallback-document')&&getComputedStyle(document.querySelector('.v3-fallback-document')).display!=='none',sceneMounted:!!document.querySelector('.v3-scene-wrap canvas')})`,
      returnByValue: true,
    });
    const reduced = reducedResult.result?.value || {};
    const reducedShot = await cdp("Page.captureScreenshot", { format: "png", fromSurface: true });
    writeFileSync(path.join(outputDir, "home--reduced-motion-1280.png"), Buffer.from(reducedShot.data, "base64"));
    await cdp("Emulation.setEmulatedMedia", { features: [] });
    await cdp("Page.addScriptToEvaluateOnNewDocument", {
      source: `(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl'||type==='webgl2'||type==='experimental-webgl')return null;return original.call(this,type,...args)}})()`,
    });
    await cdp("Page.navigate", { url: `${baseUrl}/` });
    await delay(settleMs);
    const fallbackResult = await cdp("Runtime.evaluate", {
      expression: `({fallbackVisible:!!document.querySelector('.v3-fallback-document')&&getComputedStyle(document.querySelector('.v3-fallback-document')).display!=='none',sceneMounted:!!document.querySelector('.v3-scene-wrap canvas'),webglBlocked:!document.createElement('canvas').getContext('webgl2')&&!document.createElement('canvas').getContext('webgl')})`,
      returnByValue: true,
    });
    const noWebgl = fallbackResult.result?.value || {};
    const fallbackShot = await cdp("Page.captureScreenshot", { format: "png", fromSurface: true });
    writeFileSync(path.join(outputDir, "home--webgl-fallback-1280.png"), Buffer.from(fallbackShot.data, "base64"));
    return { reducedMotion: reduced, webglFallback: noWebgl };
  })(),
  homeActions: { destinations: actionDestinations, missingDestinations: requiredActions.filter((href) => !actionDestinations.includes(href)) },
  consoleErrors: [...new Set(errors)],
  summary: {
    screenshots: results.length + (menuResult.found ? 1 : 0) + 4 + 9,
    emptyPages: results.filter((item) => !item.textLength).map((item) => `${item.route}@${item.width}`),
    horizontalOverflow: results.filter((item) => item.horizontalOverflow).map((item) => `${item.route}@${item.width}`),
    bootstrapCredentialCopy: results.filter((item) => item.bootstrapCredentialCopy).map((item) => `${item.route}@${item.width}`),
    guardedRoutes: results.filter((item) => ["/dashboard", "/requests/new", "/templates", "/editor", "/settings"].includes(item.route) && item.url?.includes("/login")).map((item) => item.route),
  },
};
const reportFile = process.env.VISUAL_QA_REPORT_FILE || "report.json";
writeFileSync(path.join(outputDir, reportFile), `${JSON.stringify(report, null, 2)}\n`);
console.log(`Saved ${report.summary.screenshots} screenshots and ${reportFile} to ${outputDir}`);
console.log(`Horizontal overflow findings: ${report.summary.horizontalOverflow.length}`);
console.log(`Console errors: ${report.consoleErrors.length}`);
if (!menuResult.found || menuResult.expanded !== "true" || !menuResult.visible) {
  console.error("Mobile navigation interaction failed or its state was not measurable.");
  process.exitCode = 1;
}
if (!report.motionFallbacks.reducedMotion.fallbackVisible || report.motionFallbacks.reducedMotion.sceneMounted || !report.motionFallbacks.webglFallback.webglBlocked || !report.motionFallbacks.webglFallback.fallbackVisible || report.motionFallbacks.webglFallback.sceneMounted) {
  console.error("Reduced-motion or WebGL fallback did not render as expected.");
  process.exitCode = 1;
}
if (requiredActions.some((href) => !actionDestinations.includes(href))) {
  console.error(`A required homepage CTA destination is missing: ${requiredActions.filter((href) => !actionDestinations.includes(href)).join(", ")}`);
  process.exitCode = 1;
}
if (report.summary.bootstrapCredentialCopy.length) {
  console.error("The obsolete bootstrap credential disclosure is present in rendered page content.");
  process.exitCode = 1;
}
ws.close();
chrome.kill();
previewServer?.kill();
