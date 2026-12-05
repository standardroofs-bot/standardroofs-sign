import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isCloudflareR2Active } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      service: "standard-esign",
      database: "connected",
      storage: isCloudflareR2Active() && process.env.STORAGE_DRIVER === "r2" ? "cloudflare-r2" : "local-disk",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Healthcheck failed:", err);
    return NextResponse.json(
      { ok: false, error: "Database connectivity check failed" },
      { status: 503 }
    );
  }
}
