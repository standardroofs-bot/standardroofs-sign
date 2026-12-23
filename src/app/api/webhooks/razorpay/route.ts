import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PLANS, type PlanTier } from "@/lib/plans";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.warn("RAZORPAY_WEBHOOK_SECRET is not set in environment.");
      return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
    }

    if (!signature || !/^[a-f0-9]{64}$/i.test(signature)) {
      return NextResponse.json({ error: "Missing or malformed x-razorpay-signature header" }, { status: 400 });
    }

    // Verify HMAC SHA-256 signature
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const providedSignatureBytes = Buffer.from(signature, "hex");
    const expectedSignatureBytes = Buffer.from(expectedSignature, "hex");
    if (
      providedSignatureBytes.length !== expectedSignatureBytes.length ||
      !crypto.timingSafeEqual(providedSignatureBytes, expectedSignatureBytes)
    ) {
      console.error("Razorpay webhook signature verification failed.");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = String(payload.event || "");

    if (
      event === "payment.captured" ||
      event === "order.paid" ||
      event === "subscription.charged"
    ) {
      const entity =
        payload.payload?.payment?.entity ||
        payload.payload?.order?.entity ||
        payload.payload?.subscription?.entity;

      const notes = entity?.notes || {};
      const orgId = notes.organizationId;
      const targetTier = (notes.planTier || "PRO").toUpperCase() as PlanTier;
      const plan = PLANS[targetTier] || PLANS.PRO;
      const billingCycle = notes.billingCycle === "yearly" ? "yearly" : "monthly";
      const purchaseType = String(notes.purchaseType || "").toUpperCase();

      if (orgId) {
        const resetDate = new Date();
        resetDate.setMonth(resetDate.getMonth() + (billingCycle === "yearly" ? 12 : 1));

        const topUpCredits = Number(notes.creditAmount || 0);
        const isTopUp = purchaseType === "TOP_UP" && Number.isSafeInteger(topUpCredits) && topUpCredits > 0 && topUpCredits <= 500000;
        const creditType = isTopUp ? "TOP_UP_PURCHASE" : "SUBSCRIPTION_RENEWAL";
        // Prefer the payment entity ID so payment.captured and order.paid deduplicate on the same reference.
        const creditReference = String(
          payload.payload?.payment?.entity?.id || entity.id || entity.payment_id || ""
        );

        await prisma.$transaction(async (tx) => {
          if (!isTopUp) {
            await tx.organization.update({
              where: { id: orgId },
              data: {
                planTier: plan.id,
                storageLimitBytes: plan.storageLimitBytes,
                monthlyDocLimit: plan.monthlyDocLimit,
                billingCycleResetAt: resetDate,
                plan:
                  plan.id === "PRIVATE_VAULT"
                    ? "VAULT_5TB"
                    : plan.id === "ENTERPRISE"
                    ? "ENTERPRISE_1TB"
                    : plan.id === "PRO"
                    ? "PRO_100GB"
                    : "STARTER_10GB",
                storageQuotaBytes: plan.storageLimitBytes,
                razorpayCustomerId: entity.customer_id || undefined,
                razorpaySubscriptionId: entity.subscription_id || undefined,
              },
            });
          }

          if (creditReference) {
            const previousCreditEvent = await tx.creditTransaction.findFirst({
              where: { type: creditType, referenceId: creditReference },
              select: { id: true },
            });
            if (!previousCreditEvent) {
              const planCredits = billingCycle === "yearly" ? Math.max(0, plan.monthlyDocLimit * 12) : Math.max(0, plan.monthlyDocLimit);
              const grantedCredits = isTopUp ? topUpCredits : planCredits;
              if (grantedCredits > 0) {
                await tx.organization.update({
                  where: { id: orgId },
                  data: { creditBalance: { increment: grantedCredits } },
                });
              }
              const updatedOrg = await tx.organization.findUniqueOrThrow({
                where: { id: orgId },
                select: { creditBalance: true },
              });
              await tx.creditTransaction.create({
                data: {
                  organizationId: orgId,
                  type: creditType,
                  amount: grantedCredits,
                  balanceAfter: updatedOrg.creditBalance,
                  referenceId: creditReference,
                  description: isTopUp
                    ? `Razorpay top-up purchase: ${grantedCredits} document credits`
                    : `Razorpay ${billingCycle} subscription (${plan.name}): +${grantedCredits} credits`,
                },
              });
            }
          }
        });

        console.log(`Processed Razorpay event ${event} for Org ${orgId} (${isTopUp ? "top-up" : plan.name})`);
      }
    } else if (
      event === "subscription.cancelled" ||
      event === "subscription.halted" ||
      event === "subscription.paused"
    ) {
      const entity = payload.payload?.subscription?.entity;
      const orgId = entity?.notes?.organizationId;
      if (orgId) {
        const freePlan = PLANS.FREE;
        await prisma.organization.update({
          where: { id: orgId },
          data: {
            planTier: freePlan.id,
            storageLimitBytes: freePlan.storageLimitBytes,
            monthlyDocLimit: freePlan.monthlyDocLimit,
            storageQuotaBytes: freePlan.storageLimitBytes,
            plan: "STARTER_10GB",
            razorpaySubscriptionId: null,
          },
        });
        console.log(`Moved Org ${orgId} to FREE after Razorpay event: ${event}`);
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error("Razorpay webhook handler error:", err);
    return NextResponse.json({ error: "Webhook processing error" }, { status: 500 });
  }
}

