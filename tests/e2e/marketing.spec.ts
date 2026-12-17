import { expect, test } from "@playwright/test";

test("public marketing routes render and core calls to action resolve", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.locator("main h1, h1").first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("home-desktop.png"), fullPage: true });
  await expect(page.getByRole("link", { name: /get started free|start free/i }).first()).toHaveAttribute("href", "/signup");
  await expect(page.getByRole("link", { name: /explore plans|compare all plans|pricing/i }).first()).toHaveAttribute("href", "/pricing");
  for (const route of ["/features", "/how-it-works", "/pricing", "/solutions", "/security", "/about", "/contact"]) {
    await page.goto(route);
    expect(new URL(page.url()).pathname, `${route} should resolve to the requested route`).toBe(route);
    await expect(page.locator("h1").first(), `${route} should have a page heading`).toBeVisible();
  }
  await page.goto("/pricing");
  for (const tier of ["Personal Free", "Standard", "Business", "Business Pro", "Enterprise"]) {
    await expect(page.getByRole("heading", { name: tier })).toBeVisible();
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
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
});
