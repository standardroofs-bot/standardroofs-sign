import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep owner-run local previews independent from the production/default .next build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: { cpus: 1, workerThreads: false },
  serverExternalPackages: ["bcryptjs", "nodemailer", "pdf-lib", "mammoth", "xlsx"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

