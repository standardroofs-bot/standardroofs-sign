import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const organizationId = String(body.organizationId || "").trim();
    if (!organizationId) {
      return NextResponse.json({ error: "organizationId is required." }, { status: 400 });
    }

    // Verify membership strictly in Prisma — never trust a client-supplied org ID
    const membership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: user.id,
          organizationId,
        },
      },
      include: {
        organization: {
          select: { id: true, name: true, slug: true, planTier: true },
        },
      },
    });

    if (!membership) {
      return NextResponse.json(
        { error: "You do not have access to this organization." },
        { status: 403 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { activeOrgId: organizationId },
    });

    return NextResponse.json({
      ok: true,
      activeOrg: membership.organization,
      role: membership.role,
    });
  } catch (err) {
    console.error("Workspace switch error:", err);
    return NextResponse.json({ error: "Could not switch workspace." }, { status: 500 });
  }
}
