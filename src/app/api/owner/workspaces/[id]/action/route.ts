import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isPlatformOwner } from "@/lib/owner-auth";
import { getPlanConfig, type PlanTier } from "@/lib/plans";
import { TRIAL_DAYS } from "@/lib/entitlements";
import { logSecurityEvent } from "@/lib/rate-limit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isPlatformOwner(user)) {
    return NextResponse.json({ error: "Forbidden — Platform owner access only." }, { status: 403 });
  }

  const { id } = await context.params;
  const org = await prisma.organization.findUnique({ where: { id } });
  if (!org) {
    return NextResponse.json({ error: "Workspace not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const action = String(body.action || "").trim();
  logSecurityEvent("OWNER_ACTION", {
    actorId: user.id,
    actorEmail: user.email,
    orgId: org.id,
    action,
  });

  if (action === "extend_trial") {
    const days = Math.max(1, Math.min(365, Number(body.days || 14)));
    const base =
      org.trialEndsAt && org.trialEndsAt.getTime() > Date.now()
        ? org.trialEndsAt
        : new Date();
    const newEnds = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
    const updated = await prisma.organization.update({
      where: { id: org.id },
      data: {
        trialStartedAt: org.trialStartedAt || new Date(),
        trialEndsAt: newEnds,
        // Keep createdAt untouched; trialEndsAt tracks explicit owner extension
      },
      select: { id: true, trialEndsAt: true },
    });
    return NextResponse.json({ ok: true, trialEndsAt: updated.trialEndsAt?.toISOString() });
  }

  if (action === "activate_plan") {
    const tier = String(body.planTier || "BUSINESS").toUpperCase() as PlanTier;
    const days = Math.max(1, Math.min(3650, Number(body.days || 30)));
    const plan = getPlanConfig(tier);
    const endsAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const updated = await prisma.organization.update({
      where: { id: org.id },
      data: {
        planTier: plan.id,
        storageLimitBytes: plan.storageLimitBytes,
        storageQuotaBytes: plan.storageLimitBytes,
        monthlyDocLimit: plan.monthlyDocLimit,
        subscriptionEndsAt: plan.id === "FREE" ? null : endsAt,
        billingCycleResetAt: plan.id === "FREE" ? null : endsAt,
        trialEndsAt:
          plan.id === "FREE"
            ? new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000)
            : org.trialEndsAt,
      },
      select: { id: true, planTier: true, subscriptionEndsAt: true },
    });
    return NextResponse.json({
      ok: true,
      planTier: updated.planTier,
      planName: plan.name,
      subscriptionEndsAt: updated.subscriptionEndsAt?.toISOString() || null,
    });
  }

  if (action === "grant_credits") {
    const amount = Math.floor(Number(body.amount || 0));
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) {
      return NextResponse.json({ error: "Enter a valid bonus credit amount (1–100000)." }, { status: 400 });
    }
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.organization.update({
        where: { id: org.id },
        data: { creditBalance: { increment: amount } },
        select: { creditBalance: true },
      });
      await tx.creditTransaction.create({
        data: {
          organizationId: org.id,
          type: "ADJUSTMENT",
          amount,
          balanceAfter: updated.creditBalance,
          referenceId: `owner:${user.id}:${Date.now()}`,
          description: `Owner manual credit grant (+${amount} credits)`,
        },
      });
      return updated;
    });
    return NextResponse.json({ ok: true, creditBalance: result.creditBalance });
  }

  if (action === "suspend" || action === "reactivate") {
    const nextStatus = action === "suspend" ? "SUSPENDED" : "ACTIVE";
    await prisma.organization.update({
      where: { id: org.id },
      data: { status: nextStatus },
    });
    return NextResponse.json({ ok: true, status: nextStatus });
  }

  return NextResponse.json({ error: "Unknown owner action." }, { status: 400 });
}
