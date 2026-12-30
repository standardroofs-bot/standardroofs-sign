import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasFeature, planUpgradeErrorResponse } from "@/lib/entitlements";
import { generateApiKey } from "@/lib/integrations-crypto";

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

  const keys = await prisma.apiKey.findMany({
    where: { organizationId: user.activeOrg.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      label: true,
      keyPrefix: true,
      scopes: true,
      lastUsedAt: true,
      revokedAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ keys });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isOrgAdmin(user.activeOrgRole, user.role)) {
    return NextResponse.json({ error: "Only workspace owners and admins can manage API keys." }, { status: 403 });
  }
  if (!hasFeature(user.activeOrg.planTier, "api_limited", user.role, user.activeOrg.createdAt)) {
    return planUpgradeErrorResponse("api_limited");
  }

  const body = await req.json().catch(() => ({}));
  const label = String(body.label || "").trim().slice(0, 80);
  if (!label) {
    return NextResponse.json({ error: "Please enter a label for this API key." }, { status: 400 });
  }

  const { rawKey, keyPrefix, keyHash } = generateApiKey();
  const created = await prisma.apiKey.create({
    data: {
      organizationId: user.activeOrg.id,
      label,
      keyPrefix,
      keyHash,
      scopes: "documents:read,documents:write",
      createdById: user.id,
    },
    select: {
      id: true,
      label: true,
      keyPrefix: true,
      scopes: true,
      lastUsedAt: true,
      revokedAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ key: created, rawKey }, { status: 201 });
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
    return NextResponse.json({ error: "API key id is required." }, { status: 400 });
  }

  const existing = await prisma.apiKey.findFirst({
    where: { id, organizationId: user.activeOrg.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "API key not found." }, { status: 404 });
  }

  await prisma.apiKey.update({
    where: { id: existing.id },
    data: { revokedAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}
