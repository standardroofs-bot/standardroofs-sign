import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/products/", "/solutions/", "/industries/", "/integrations/"],
      disallow: [
        "/api/",
        "/admin",
        "/dashboard",
        "/drive",
        "/editor",
        "/requests",
        "/settings",
        "/templates",
        "/sign/",
        "/s/",
        "/verify",
        "/login",
        "/signup",
        "/forgot-password",
      ],
    },
    sitemap: "https://standardesignature.com/sitemap.xml",
  };
}
