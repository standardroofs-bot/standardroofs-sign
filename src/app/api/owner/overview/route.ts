import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isPlatformOwner } from "@/lib/owner-auth";
import { getPlanConfig } from "@/lib/plans";
import { getTrialStatus } from "@/lib/entitlements";
import { sanitizeDbError } from "@/lib/db-error";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isPlatformOwner(user)) {
    return NextResponse.json({ error: "Forbidden — Platform owner access only." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const q = String(searchParams.get("q") || "").trim().toLowerCase();

    // REQ-OWN-10 / D19: Explicit safe select prevents P2022 crashes if optional trial columns are pending migration.
    const orgs = await prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        email: true,
        address: true,
        planTier: true,
        status: true,
        creditBalance: true,
        docsSentThisMonth: true,
        storageUsedBytes: true,
        createdAt: true,
        memberships: {
          orderBy: { createdAt: "asc" },
          take: 1,
          select: { user: { select: { email: true, name: true } } },
        },
        _count: {
          select: {
            requests: true,
            templates: true,
          },
        },
      },
    });

    let activeTrials = 0;
    let paidSubscribers = 0;
    let mrrInr = 0;
    let totalDocuments = 0;
    let totalStorageBytes = BigInt(0);

    const workspaces = orgs.map((org) => {
      const plan = getPlanConfig(org.planTier);
      const trial = getTrialStatus(org.createdAt, org.planTier, null);
      if (trial.isTrialActive) activeTrials++;
      if (trial.isPaidPlan) {
        paidSubscribers++;
        mrrInr += plan.priceInr || 0;
      }
      totalDocuments += org._count.requests;
      totalStorageBytes += BigInt(org.storageUsedBytes || 0);

      const ownerUser = org.memberships[0]?.user;
      return {
        id: org.id,
        name: org.name,
        slug: org.slug,
        ownerEmail: ownerUser?.email || org.email || "—",
        ownerName: ownerUser?.name || "—",
        location: org.address || "—",
        planTier: plan.id,
        planName: plan.name,
        status: org.status,
        isTrialActive: trial.isTrialActive,
        isTrialExpired: trial.isTrialExpired,
        daysRemaining: trial.daysRemaining,
        trialEndsAt: trial.trialEndsAt?.toISOString() || null,
        subscriptionEndsAt: null,
        creditBalance: org.creditBalance,
        docsSentThisMonth: org.docsSentThisMonth,
        documentCount: org._count.requests,
        templateCount: org._count.templates,
        apiKeyCount: 0,
        webhookCount: 0,
        storageUsedBytes: Number(org.storageUsedBytes || 0),
        createdAt: org.createdAt.toISOString(),
      };
    });

    const filtered = q
      ? workspaces.filter(
          (w) =>
            w.name.toLowerCase().includes(q) ||
            w.ownerEmail.toLowerCase().includes(q) ||
            w.planName.toLowerCase().includes(q) ||
            w.location.toLowerCase().includes(q)
        )
      : workspaces;

    return NextResponse.json({
      kpis: {
        totalWorkspaces: orgs.length,
        activeTrials,
        paidSubscribers,
        mrrInr,
        totalDocuments,
        totalStorageBytes: Number(totalStorageBytes),
      },
      workspaces: filtered,
    });
  } catch (err) {
    const safe = sanitizeDbError(err, { route: "GET /api/owner/overview", orgId: user.activeOrg?.id });
    return NextResponse.json({ error: safe.message, code: safe.code }, { status: safe.status });
  }
}
