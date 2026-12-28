import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasFeature, planUpgradeErrorResponse } from "@/lib/entitlements";
import { signWebhookPayload } from "@/lib/integrations-crypto";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const isAllowedRole =
    String(user.role || "").toUpperCase() === "SUPER_ADMIN" ||
    ["OWNER", "ADMIN"].includes(String(user.activeOrgRole || "").toUpperCase());
  if (!isAllowedRole) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!hasFeature(user.activeOrg.planTier, "api_limited", user.role, user.activeOrg.createdAt)) {
    return planUpgradeErrorResponse("api_limited");
  }

  const body = await req.json().catch(() => ({}));
  const id = String(body.id || "").trim();
  if (!id) {
    return NextResponse.json({ error: "Webhook endpoint id is required." }, { status: 400 });
  }

  const endpoint = await prisma.webhookEndpoint.findFirst({
    where: { id, organizationId: user.activeOrg.id },
  });
  if (!endpoint) {
    return NextResponse.json({ error: "Webhook endpoint not found." }, { status: 404 });
  }

  const payload = JSON.stringify({
    event: "webhook.test",
    organizationId: user.activeOrg.id,
    timestamp: new Date().toISOString(),
    data: {
      message: "Test webhook ping from Standard eSignature",
      endpointId: endpoint.id,
      sampleEvent: "document.completed",
      sampleRequestId: "req_sample_001",
    },
  });
  const signature = signWebhookPayload(payload, endpoint.secret);

  let status = 0;
  let errorMessage = "";
  try {
    const res = await fetch(endpoint.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-standard-event": "webhook.test",
        "x-standard-signature": `sha256=${signature}`,
      },
      body: payload,
      signal: AbortSignal.timeout(8000),
    });
    status = res.status;
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Could not reach webhook URL.";
  }

  await prisma.webhookEndpoint.update({
    where: { id: endpoint.id },
    data: { lastStatus: status || null, lastDeliveryAt: new Date() },
  });

  if (status >= 200 && status < 300) {
    return NextResponse.json({ ok: true, status });
  }
  return NextResponse.json(
    {
      ok: false,
      status: status || null,
      error: errorMessage || `Webhook endpoint responded with HTTP ${status}.`,
    },
    { status: 502 }
  );
}
