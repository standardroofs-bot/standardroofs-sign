import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlanConfig, type PlanTier } from "@/lib/plans";
import { isRazorpayConfigured, verifyRazorpayOrderSignature } from "@/lib/razorpay";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      { configured: false, code: "RAZORPAY_ON_HOLD", error: "Razorpay keys are not configured yet." },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const orderId = String(body.razorpay_order_id || "").trim();
  const paymentId = String(body.razorpay_payment_id || "").trim();
  const signature = String(body.razorpay_signature || "").trim();
  const tier = String(body.planTier || "PRO").toUpperCase() as PlanTier;
  const billingCycle = body.billingCycle === "yearly" ? "yearly" : "monthly";

  if (!verifyRazorpayOrderSignature({ orderId, paymentId, signature })) {
    return NextResponse.json({ error: "Invalid Razorpay payment signature." }, { status: 400 });
  }

  const plan = getPlanConfig(tier);
  const now = new Date();
  const endsAt = new Date(now);
  endsAt.setMonth(endsAt.getMonth() + (billingCycle === "yearly" ? 12 : 1));
  const grantedCredits =
    plan.monthlyDocLimit > 0
      ? billingCycle === "yearly"
        ? plan.monthlyDocLimit * 12
        : plan.monthlyDocLimit
      : 0;

  const orgId = user.activeOrg.id;
  await prisma.$transaction(async (tx) => {
    const existing = await tx.creditTransaction.findFirst({
      where: { type: "SUBSCRIPTION_RENEWAL", referenceId: paymentId },
      select: { id: true },
    });
    if (existing) return;

    const updated = await tx.organization.update({
      where: { id: orgId },
      data: {
        planTier: plan.id,
        storageLimitBytes: plan.storageLimitBytes,
        storageQuotaBytes: plan.storageLimitBytes,
        monthlyDocLimit: plan.monthlyDocLimit,
        billingCycleResetAt: endsAt,
        subscriptionEndsAt: endsAt,
        creditBalance: grantedCredits > 0 ? { increment: grantedCredits } : undefined,
        razorpaySubscriptionId: orderId,
      },
      select: { creditBalance: true },
    });

    await tx.creditTransaction.create({
      data: {
        organizationId: orgId,
        type: "SUBSCRIPTION_RENEWAL",
        amount: grantedCredits,
        balanceAfter: updated.creditBalance,
        referenceId: paymentId,
        description: `Razorpay ${billingCycle} plan activation (${plan.name})`,
      },
    });
  });

  return NextResponse.json({
    ok: true,
    planTier: plan.id,
    planName: plan.name,
    subscriptionEndsAt: endsAt.toISOString(),
  });
}
