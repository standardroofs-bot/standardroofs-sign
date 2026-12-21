import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = (process.env.PREVIEW_URL || "http://localhost:3032").replace(/\/$/, "");
const outputDir = path.resolve(process.env.PREVIEW_SCREENSHOT_DIR || "artifacts/visual-qa/current-source");
await mkdir(outputDir, { recursive: true });

let browser;
let browserChannel;
for (const channel of ["chrome", "msedge"]) {
  try {
    browser = await chromium.launch({ channel, headless: true });
    browserChannel = channel;
    break;
  } catch {
    // Try the other installed browser without logging system paths.
  }
}
if (!browser) throw new Error("Could not launch local Chrome or Edge for preview capture.");

const results = [];
const functional = {};
const runtime = { consoleErrors: [], pageErrors: [], failedAssets: [] };
function safeUrl(input) {
  try { const u = new URL(input); return `${u.origin}${u.pathname}`; } catch { return "invalid-url"; }
}
function safeMessage(input) {
  return String(input)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
    .replace(/([?&](?:code|state|token|key|secret|password)=)[^&\s]*/gi, "$1[redacted]")
    .slice(0, 300);
}
async function revealScrollableContent(page) {
  await page.evaluate(async () => {
    const step = Math.max(320, Math.floor(window.innerHeight * 0.65));
    const max = document.documentElement.scrollHeight;
    for (let y = 0; y < max; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
}
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on("pageerror", (error) => runtime.pageErrors.push({ name: error.name, message: safeMessage(error.message) }));
  page.on("console", (message) => { if (message.type() === "error") runtime.consoleErrors.push(safeMessage(message.text())); });
  page.on("requestfailed", (request) => {
    if (/\.(?:js|css|woff2?|ttf|otf|png|jpe?g|webp|svg)(?:$|\?)/i.test(request.url())) runtime.failedAssets.push({ url: safeUrl(request.url()), error: request.failure()?.errorText || "request-failed" });
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && /\.(?:js|css|woff2?|ttf|otf|png|jpe?g|webp|svg)(?:$|\?)/i.test(response.url())) runtime.failedAssets.push({ url: safeUrl(response.url()), status: response.status() });
  });
  for (const route of ["/", "/login", "/signup", "/forgot-password"]) {
    const response = await page.goto(`${baseUrl}${route}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(route === "/" ? 7200 : 300);
    const title = await page.title();
    const heading = await page.locator("h1, h2").first().innerText().catch(() => "");
    const status = response?.status() ?? 0;
    const file = `${route === "/" ? "home" : route.slice(1)}--desktop.png`;
    if (route === "/") {
      await page.screenshot({ path: path.join(outputDir, "home-hero--desktop.png"), animations: "disabled" });
      await page.locator("#agreement-journey").scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(outputDir, "home-journey--desktop.png"), animations: "disabled" });
      await page.locator(".ecosystem-section").scrollIntoViewIfNeeded();
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(outputDir, "home-integrations--desktop.png"), animations: "disabled" });
    }
    await revealScrollableContent(page);
    await page.screenshot({ path: path.join(outputDir, file), fullPage: route === "/", animations: "disabled" });
    results.push({ route, viewport: "desktop", status, title, heading, screenshot: file });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/", "/login", "/signup", "/forgot-password"]) {
    const response = await page.goto(`${baseUrl}${route}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(route === "/" ? 1200 : 200);
    const file = `${route === "/" ? "home" : route.slice(1)}--mobile.png`;
    if (route === "/") {
      await page.screenshot({ path: path.join(outputDir, "home-hero--mobile.png"), animations: "disabled" });
      await page.locator("#agreement-journey").scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(outputDir, "home-journey--mobile.png"), animations: "disabled" });
      await page.locator(".ecosystem-section").scrollIntoViewIfNeeded();
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(outputDir, "home-integrations--mobile.png"), animations: "disabled" });
    }
    await revealScrollableContent(page);
    await page.screenshot({ path: path.join(outputDir, file), fullPage: route === "/", animations: "disabled" });
    const layout = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));
    results.push({ route, viewport: "mobile", status: response?.status() ?? 0, screenshot: file, ...layout });
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${baseUrl}/login`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  const loginPassword = page.locator("#login-password");
  await page.getByRole("button", { name: "Show password" }).click();
  functional.passwordVisibilityToggle = await loginPassword.getAttribute("type") === "text";
  functional.googleLoginLink = await page.locator('a[href="/api/auth/google/start"]').count() === 1;
  functional.forgotPasswordLink = await page.locator('a[href="/forgot-password"]').count() > 0;
  const loginCopy = (await page.locator("body").innerText()).toLowerCase();
  functional.loginDoesNotRenderDefaultCredentials = !/(default\s+admin|default\s+password|administrator\s+credentials)/.test(loginCopy);

  await page.goto(`${baseUrl}/signup`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  await page.getByRole("button", { name: "Business" }).click();
  functional.businessRegistrationFields = await page.locator("#signup-company").isVisible();
  await page.getByRole("button", { name: "Personal" }).click();
  const signupPassword = page.locator("#signup-password");
  await page.getByRole("button", { name: "Show password" }).click();
  functional.signupPasswordVisibilityToggle = await signupPassword.getAttribute("type") === "text";
  functional.googleSignupUsesAuthStart = await page.locator('a[href="/api/auth/google/start"]').count() === 1;

  await page.goto(`${baseUrl}/forgot-password`, { waitUntil: "domcontentloaded" });
  functional.passwordRecoveryFormRendered = await page.locator("form").count() > 0 && await page.locator('input[type="email"]').count() === 1;

  const dashboardResponse = await page.goto(`${baseUrl}/dashboard`, { waitUntil: "domcontentloaded" });
  functional.protectedDashboardRedirectsToLogin = new URL(page.url()).pathname === "/login";
  functional.dashboardRedirectHttpStatus = dashboardResponse?.status() ?? 0;
  await page.goto(`${baseUrl}/admin`, { waitUntil: "domcontentloaded" });
  functional.adminConsoleRequiresAuthentication = new URL(page.url()).pathname === "/login";

  const oauthResponse = await page.request.get(`${baseUrl}/api/auth/google/start`, { maxRedirects: 0 });
  const oauthLocation = oauthResponse.headers().location;
  functional.googleStartRedirectStatus = oauthResponse.status();
  functional.googleStartRedirectHost = oauthLocation ? new URL(oauthLocation).hostname : null;
  functional.googleStateCookieIssued = /google.*state/i.test(oauthResponse.headers()["set-cookie"] || "");

  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  const demoTabs = page.locator('.demo-tabs [role="tab"]');
  if (await demoTabs.count() === 3) {
    await demoTabs.nth(0).focus();
    await demoTabs.nth(0).press("ArrowRight");
    functional.signingDemoArrowKeysSelectAndFocus = await demoTabs.nth(1).getAttribute("aria-selected") === "true" && await demoTabs.nth(1).evaluate((el) => el === document.activeElement);
    await demoTabs.nth(1).press("End");
    functional.signingDemoHomeEndNavigation = await demoTabs.nth(2).getAttribute("aria-selected") === "true" && await demoTabs.nth(2).evaluate((el) => el === document.activeElement);
  } else {
    functional.signingDemoArrowKeysSelectAndFocus = false;
    functional.signingDemoHomeEndNavigation = false;
  }

  const report = { baseUrl, browserChannel, capturedAt: new Date().toISOString(), results, functional };
  for (let i = 0; i < 2; i++) {
    await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
    functional[`homepageReload${i + 1}Renders`] = await page.locator("h1").first().isVisible();
  }
  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(7000);
  functional.webglHeroSceneInitializes = await page.locator(".hero-experience.hero-scene-active").count() === 1;
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
      return original.call(this, type, ...args);
    };
  });
  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  functional.staticHeroFallbackWithoutWebGL = await page.locator(".hero-static-document").isVisible();
  functional.noUncaughtPageErrors = runtime.pageErrors.length === 0;
  functional.noConsoleErrors = runtime.consoleErrors.length === 0;
  const recoveredAssets = [];
  const unresolvedAssets = [];
  for (const asset of runtime.failedAssets) {
    if (asset.error === "net::ERR_ABORTED") {
      try {
        const response = await page.request.get(asset.url, { timeout: 10000 });
        if (response.ok()) { recoveredAssets.push(asset); continue; }
      } catch {}
    }
    unresolvedAssets.push(asset);
  }
  runtime.recoveredAssets = recoveredAssets;
  runtime.failedAssets = unresolvedAssets;
  functional.noFailedStaticAssets = unresolvedAssets.length === 0;
  report.runtime = runtime;
  await writeFile(path.join(outputDir, "preview-report.json"), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
} finally {
  let timeout;
  try {
    await Promise.race([browser.close(), new Promise((resolve) => { timeout = setTimeout(resolve, 5000); })]);
  } finally {
    clearTimeout(timeout);
  }
}
process.exit(process.exitCode ?? 0);
