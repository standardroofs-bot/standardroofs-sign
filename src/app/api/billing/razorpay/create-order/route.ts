import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getPlanConfig, type PlanTier } from "@/lib/plans";
import {
  createRazorpayOrder,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpay";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const canBill =
    String(user.role || "").toUpperCase() === "SUPER_ADMIN" ||
    ["OWNER", "ADMIN"].includes(String(user.activeOrgRole || "").toUpperCase());
  if (!canBill) {
    return NextResponse.json({ error: "Only workspace owners/admins can upgrade plans." }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const tier = String(body.planTier || "PRO").toUpperCase() as PlanTier;
  const billingCycle = body.billingCycle === "yearly" ? "yearly" : "monthly";
  const plan = getPlanConfig(tier);

  if (plan.contactOnly || plan.priceInr === null || plan.priceInr <= 0) {
    return NextResponse.json({
      configured: isRazorpayConfigured(),
      contactRequired: true,
      message: "Custom plan upgrades are activated by our team. Contact info@standardesignature.com.",
    });
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        code: "RAZORPAY_ON_HOLD",
        planTier: plan.id,
        planName: plan.name,
        message:
          "Online payments are temporarily on hold. Submit an upgrade request and our team will activate your plan promptly.",
      },
      { status: 503 }
    );
  }

  const amountInr =
    billingCycle === "yearly" ? plan.yearlyPriceInr || plan.priceInr * 12 : plan.priceInr;
  const amountPaise = Math.round(amountInr * 100);

  try {
    const order = await createRazorpayOrder({
      amountPaise,
      currency: "INR",
      receipt: `org_${user.activeOrg.id.slice(0, 10)}_${Date.now().toString().slice(-8)}`,
      notes: {
        organizationId: user.activeOrg.id,
        planTier: plan.id,
        billingCycle,
        userId: user.id,
      },
    });
    return NextResponse.json({
      configured: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: getRazorpayPublicKeyId(),
      planTier: plan.id,
      planName: plan.name,
      billingCycle,
    });
  } catch (err) {
    console.error("Razorpay create-order error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Unable to create Razorpay order right now." },
      { status: 502 }
    );
  }
}
