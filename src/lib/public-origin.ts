/**
 * Resolves the true public origin behind reverse proxies (Nginx/Cloudflare).
 * Prevents redirecting users to internal loopback addresses like http://localhost:3046.
 */
export function getPublicOrigin(req: Request): string {
  const envOrigin = (process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || "").trim().replace(/\/+$/, "");
  if (envOrigin && /^https?:\/\//i.test(envOrigin)) {
    return envOrigin;
  }

  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("host")?.split(",")[0]?.trim();
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();

  if (host && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
    const proto = forwardedProto === "http" || forwardedProto === "https" ? forwardedProto : "https";
    return `${proto}://${host}`;
  }

  return new URL(req.url).origin;
}
