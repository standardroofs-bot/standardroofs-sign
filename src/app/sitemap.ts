import type { MetadataRoute } from "next";

const siteUrl = "https://standardesignature.com";

/** Public marketing routes only; authenticated workspace and token routes stay out of search. */
const publicRoutes = [
  "/",
  "/features",
  "/how-it-works",
  "/solutions",
  "/pricing",
  "/enterprise",
  "/integrations",
  "/developers",
  "/api-docs",
  "/resources",
  "/trust",
  "/security",
  "/help",
  "/about",
  "/contact",
  "/request-demo",
  "/privacy",
  "/terms",
  ...["electronic-signatures", "request-signatures", "document-editor", "document-management", "templates", "bulk-sending", "web-forms", "pdf-tools", "agreement-automation", "agreement-management", "mobile-signing", "whatsapp-signing"].map((slug) => `/products/${slug}`),
  ...["construction", "real-estate", "manufacturing", "healthcare", "education", "finance", "technology", "professional-services"].map((slug) => `/industries/${slug}`),
  ...["whatsapp-business", "email-smtp", "razorpay", "zoho-crm", "salesforce", "hubspot", "google-drive", "microsoft-365-onedrive", "dropbox", "slack", "microsoft-teams", "zapier-make-n8n", "stripe"].map((slug) => `/integrations/${slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: new URL(route, siteUrl).toString(),
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/pricing" || route === "/features" ? 0.8 : 0.6,
  }));
}
