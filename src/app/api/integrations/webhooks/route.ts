import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasFeature, planUpgradeErrorResponse } from "@/lib/entitlements";
import {
  WEBHOOK_EVENTS,
  generateWebhookSecret,
  isValidWebhookUrl,
} from "@/lib/integrations-crypto";

function isOrgAdmin(role?: string | null, globalRole?: string | null) {
  return (
    String(globalRole || "").toUpperCase() === "SUPER_ADMIN" ||
    ["OWNER", "ADMIN"].includes(String(role || "").toUpperCase())
  );
}

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isOrgAdmin(user.activeOrgRole, user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const endpoints = await prisma.webhookEndpoint.findMany({
    where: { organizationId: user.activeOrg.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      label: true,
      url: true,
      eventsJson: true,
      isActive: true,
      lastStatus: true,
      lastDeliveryAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    endpoints: endpoints.map((e) => ({
      ...e,
      events: (() => {
        try {
          return JSON.parse(e.eventsJson);
        } catch {
          return [...WEBHOOK_EVENTS];
        }
      })(),
    })),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isOrgAdmin(user.activeOrgRole, user.role)) {
    return NextResponse.json({ error: "Only workspace owners and admins can manage webhooks." }, { status: 403 });
  }
  if (!hasFeature(user.activeOrg.planTier, "api_limited", user.role, user.activeOrg.createdAt)) {
    return planUpgradeErrorResponse("api_limited");
  }

  const body = await req.json().catch(() => ({}));
  const url = String(body.url || "").trim();
  const label = String(body.label || "").trim().slice(0, 80);
  if (!isValidWebhookUrl(url)) {
    return NextResponse.json(
      { error: "Please enter a valid http:// or https:// webhook endpoint URL." },
      { status: 400 }
    );
  }

  const allowedSet = new Set<string>(WEBHOOK_EVENTS);
  const requestedEvents: string[] = Array.isArray(body.events)
    ? body.events.filter((ev: unknown): ev is string => typeof ev === "string" && allowedSet.has(ev))
    : [...WEBHOOK_EVENTS];
  const events = requestedEvents.length > 0 ? requestedEvents : [...WEBHOOK_EVENTS];
  const secret = generateWebhookSecret();

  const created = await prisma.webhookEndpoint.create({
    data: {
      organizationId: user.activeOrg.id,
      label: label || new URL(url).hostname,
      url,
      secret,
      eventsJson: JSON.stringify(events),
      isActive: true,
    },
    select: {
      id: true,
      label: true,
      url: true,
      eventsJson: true,
      isActive: true,
      lastStatus: true,
      lastDeliveryAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json(
    {
      endpoint: { ...created, events },
      secret,
    },
    { status: 201 }
  );
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isOrgAdmin(user.activeOrgRole, user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Webhook id is required." }, { status: 400 });
  }

  const existing = await prisma.webhookEndpoint.findFirst({
    where: { id, organizationId: user.activeOrg.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Webhook endpoint not found." }, { status: 404 });
  }

  await prisma.webhookEndpoint.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
