import { expect, test } from "@playwright/test";

const publicMarketingRoutes = [
  "/", "/features", "/how-it-works", "/solutions", "/pricing", "/about",
  "/contact", "/request-demo", "/enterprise", "/security", "/trust", "/help",
  "/privacy", "/terms", "/resources", "/developers", "/api-docs", "/integrations",
  ...["electronic-signatures", "request-signatures", "document-editor", "document-management", "templates", "bulk-sending", "web-forms", "pdf-tools", "agreement-automation", "agreement-management", "mobile-signing", "whatsapp-signing"].map((slug) => `/products/${slug}`),
  ...["construction", "real-estate", "manufacturing", "healthcare", "education", "finance", "technology", "professional-services"].map((slug) => `/industries/${slug}`),
  ...["small-business", "sales", "hr", "legal", "finance", "procurement", "operations", "enterprise"].map((slug) => `/teams/${slug}`),
  ...["whatsapp-business", "email-smtp", "razorpay", "zoho-crm", "salesforce", "hubspot", "google-drive", "microsoft-365-onedrive", "dropbox", "slack", "microsoft-teams", "zapier-make-n8n", "stripe"].map((slug) => `/integrations/${slug}`),
];

test("public marketing routes render and core calls to action resolve", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.locator("main h1, h1").first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("home-desktop.png"), fullPage: true });
  await expect(page.getByRole("link", { name: /get started|create a workspace/i }).first()).toHaveAttribute("href", "/signup");
  await expect(page.getByRole("link", { name: "Pricing" }).first()).toHaveAttribute("href", "/pricing");
  for (const route of publicMarketingRoutes) {
    await page.goto(route);
    expect(new URL(page.url()).pathname, `${route} should resolve to the requested route`).toBe(route);
    await expect(page.locator("h1").first(), `${route} should have a page heading`).toBeVisible();
  }
  await page.goto("/pricing");
  for (const tier of ["Personal Free", "Standard", "Business", "Business Pro", "Enterprise"]) {
    await expect(page.getByRole("heading", { name: tier, exact: true })).toBeVisible();
  }
  await expect(page.getByText("Coming Soon / Contact Sales")).toBeVisible();
});

test("mobile marketing layout fits the viewport and exposes navigation", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("home-mobile.png"), fullPage: true });
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content, "page should not overflow horizontally on a small mobile viewport").toBeLessThanOrEqual(dimensions.viewport + 1);
  await page.getByRole("button", { name: "Open navigation" }).click();
  const mobileNavigation = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNavigation).toBeVisible();
  await mobileNavigation.getByRole("button", { name: "Product" }).click();
  await expect(mobileNavigation.getByRole("link", { name: "Electronic signatures" })).toHaveAttribute("href", "/products/electronic-signatures");
});

test("desktop mega menu opens and its destinations remain public routes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const productMenu = page.getByRole("button", { name: "Product" });
  await productMenu.click();
  await expect(productMenu).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#v3-mega-menu");
  await expect(menu.getByRole("link", { name: /Electronic signatures/ })).toHaveAttribute("href", "/products/electronic-signatures");
  await expect(menu.getByRole("link", { name: /Explore product/ })).toHaveAttribute("href", "/features");
});

test("product demonstration changes stage and respects reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const sendStage = page.getByRole("tab", { name: /^Send / });
  await sendStage.click();
  await expect(sendStage).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { name: "Keep each signer in view." })).toBeVisible();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".v3-fallback-document")).toBeVisible();
  await expect(page.locator(".v3-scene-wrap canvas")).toHaveCount(0);
});
