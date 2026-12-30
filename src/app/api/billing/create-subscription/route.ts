import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS, type PlanTier } from "@/lib/plans";
import { canManageOrganization } from "@/lib/organization-access";
import { getOrgTrackingId, getUserTrackingId } from "@/lib/tracking-id";

const TOP_UP_PACKS = {
  PACK_50: { credits: 50, priceInr: 850, label: "50 Document Credits" },
  PACK_100: { credits: 100, priceInr: 1500, label: "100 Document Credits" },
  PACK_250: { credits: 250, priceInr: 3400, label: "250 Document Credits" },
  PACK_500: { credits: 500, priceInr: 6250, label: "500 Document Credits" },
} as const;

type TopUpPackId = keyof typeof TOP_UP_PACKS;

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!canManageOrganization(user.activeOrgRole)) {
      return NextResponse.json({ error: "Only organization owners and admins can manage billing." }, { status: 403 });
    }

    const action = String(body.action || "subscribe").toLowerCase();
    const billingCycle = body.billingCycle === "yearly" ? "yearly" : "monthly";

    // Allow self-serve downgrade to Personal
    if (action === "downgrade" || String(body.planTier || "").toUpperCase() === "FREE") {
      const freePlan = PLANS.FREE;
      await prisma.organization.update({
        where: { id: user.activeOrg.id },
        data: {
          planTier: freePlan.id,
          storageLimitBytes: freePlan.storageLimitBytes,
          monthlyDocLimit: freePlan.monthlyDocLimit,
          storageQuotaBytes: freePlan.storageLimitBytes,
          plan: "STARTER_10GB",
          razorpaySubscriptionId: null,
        },
      });
      return NextResponse.json({
        success: true,
        planTier: freePlan.id,
        planName: freePlan.name,
        message: "Your workspace has been moved to the Personal plan. Existing remaining credits are preserved.",
      });
    }

    const isTopUp = action === "topup";
    let amountInr = 0;
    let label = "";
    let targetPlan = PLANS.PRO;
    let topUpCredits = 0;

    if (isTopUp) {
      const packId = String(body.creditPack || "").toUpperCase() as TopUpPackId;
      if (!Object.hasOwn(TOP_UP_PACKS, packId)) {
        return NextResponse.json({ error: "Select a valid credit top-up pack." }, { status: 400 });
      }
      const pack = TOP_UP_PACKS[packId];
      amountInr = pack.priceInr;
      label = pack.label;
      topUpCredits = pack.credits;
    } else {
      const rawTier = String(body.planTier || "PRO").toUpperCase();
      if (!Object.hasOwn(PLANS, rawTier)) {
        return NextResponse.json({ error: "Select a valid plan." }, { status: 400 });
      }
      targetPlan = PLANS[rawTier as PlanTier];
      if (targetPlan.contactOnly || targetPlan.priceInr === null || targetPlan.priceInr <= 0) {
        return NextResponse.json({ error: "This plan requires a pricing discussion and cannot be checked out online." }, { status: 400 });
      }
      amountInr = billingCycle === "yearly" ? (targetPlan.yearlyPriceInr ?? targetPlan.priceInr * 12) : targetPlan.priceInr;
      label = `${targetPlan.name} (${billingCycle === "yearly" ? "Annual" : "Monthly"})`;
    }

    const rzpKeyId = process.env.RAZORPAY_KEY_ID;
    const rzpSecret = process.env.RAZORPAY_KEY_SECRET;
    const paymentMode = (process.env.RAZORPAY_MODE || "test").toLowerCase();
    const hasAnyRazorpayCredential = Boolean(rzpKeyId || rzpSecret);
    const isTestConfiguration =
      paymentMode === "test" &&
      Boolean(rzpKeyId?.startsWith("rzp_test_")) &&
      Boolean(rzpSecret);
    const isLiveConfiguration =
      paymentMode === "live" &&
      Boolean(rzpKeyId?.startsWith("rzp_live_")) &&
      Boolean(rzpSecret);
    const hasConfiguredRazorpay = isTestConfiguration || isLiveConfiguration;

    if (hasAnyRazorpayCredential && !hasConfiguredRazorpay) {
      return NextResponse.json(
        { error: "Razorpay credentials do not match the configured payment mode." },
        { status: 503 }
      );
    }

    if (hasConfiguredRazorpay) {
      const amountPaise = amountInr * 100;
      const authHeader = `Basic ${Buffer.from(`${rzpKeyId}:${rzpSecret}`).toString("base64")}`;

      const userTrackingId = getUserTrackingId(user.id);
      const orgTrackingId = getOrgTrackingId(user.activeOrg.id);

      const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: `${orgTrackingId}_${Date.now().toString().slice(-6)}`.slice(0, 40),
          notes: {
            organizationId: user.activeOrg.id,
            orgTrackingId,
            userId: user.id,
            userTrackingId,
            planTier: targetPlan.id,
            billingCycle,
            creditAmount: isTopUp ? String(topUpCredits) : String(billingCycle === "yearly" ? targetPlan.monthlyDocLimit * 12 : targetPlan.monthlyDocLimit),
            purchaseType: isTopUp ? "TOP_UP" : "SUBSCRIPTION",
          },
        }),
      });

      if (!orderRes.ok) {
        console.error("Razorpay order creation failed with status", orderRes.status);
        return NextResponse.json(
          { error: "Payment provider could not create an order. No plan changes were made." },
          { status: 502 }
        );
      }

      const orderData = await orderRes.json();
      return NextResponse.json({
        live: paymentMode === "live",
        keyId: rzpKeyId,
        orderId: orderData.id,
        amount: amountPaise,
        currency: "INR",
        billingCycle,
        purchaseType: isTopUp ? "TOP_UP" : "SUBSCRIPTION",
        planTier: targetPlan.id,
        planName: label,
        creditAmount: isTopUp ? topUpCredits : (billingCycle === "yearly" ? targetPlan.monthlyDocLimit * 12 : targetPlan.monthlyDocLimit),
        orgName: user.activeOrg.name,
        orgTrackingId,
        userEmail: user.email,
        userName: user.name,
        userTrackingId,
      });
    }

    // Local-only demo upgrades must be explicitly enabled and can never run in production.
    if (process.env.NODE_ENV === "production" || process.env.ENABLE_DEMO_BILLING !== "true") {
      return NextResponse.json(
        { error: "Payment checkout is not configured yet. Please add Razorpay keys to enable online payments." },
        { status: 503 }
      );
    }

    const grantedCredits = isTopUp
      ? topUpCredits
      : Math.max(0, billingCycle === "yearly" ? targetPlan.monthlyDocLimit * 12 : targetPlan.monthlyDocLimit);
    const resetDate = new Date();
    resetDate.setMonth(resetDate.getMonth() + (billingCycle === "yearly" ? 12 : 1));

    await prisma.$transaction(async (tx) => {
      const updated = await tx.organization.update({
        where: { id: user.activeOrg!.id },
        data: {
          ...(isTopUp
            ? {}
            : {
                planTier: targetPlan.id,
                storageLimitBytes: targetPlan.storageLimitBytes,
                monthlyDocLimit: targetPlan.monthlyDocLimit,
                billingCycleResetAt: resetDate,
                plan:
                  targetPlan.id === "PRIVATE_VAULT"
                    ? "VAULT_5TB"
                    : targetPlan.id === "ENTERPRISE"
                    ? "ENTERPRISE_1TB"
                    : targetPlan.id === "PRO"
                    ? "PRO_100GB"
                    : "STARTER_10GB",
                storageQuotaBytes: targetPlan.storageLimitBytes,
              }),
          creditBalance: { increment: grantedCredits },
        },
        select: { creditBalance: true },
      });

      await tx.creditTransaction.create({
        data: {
          organizationId: user.activeOrg!.id,
          type: isTopUp ? "TOP_UP_PURCHASE" : "SUBSCRIPTION_RENEWAL",
          amount: grantedCredits,
          balanceAfter: updated.creditBalance,
          referenceId: `demo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          description: `Demo ${label} — ${grantedCredits} document credits added (₹${amountInr.toLocaleString("en-IN")})`,
        },
      });
    });

    return NextResponse.json({
      live: false,
      demoMode: true,
      planTier: targetPlan.id,
      planName: label,
      grantedCredits,
      message: `Successfully activated ${label} (+${grantedCredits} credits) for ${user.activeOrg.name}.`,
    });
  } catch (err) {
    console.error("Create subscription error:", err);
    return NextResponse.json(
      { error: "Failed to initiate subscription upgrade." },
      { status: 500 }
    );
  }
}

