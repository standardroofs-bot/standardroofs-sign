import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep owner-run local previews independent from the production/default .next build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: { cpus: 1, workerThreads: false },
  serverExternalPackages: ["bcryptjs", "nodemailer", "pdf-lib", "mammoth", "xlsx"],
  images: {
    unoptimized: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=()" },
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
    ] }];
  },
};

export default nextConfig;

