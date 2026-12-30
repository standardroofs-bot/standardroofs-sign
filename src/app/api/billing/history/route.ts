import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlanConfig } from "@/lib/plans";
import { canManageOrganization } from "@/lib/organization-access";
import { isPlatformOwner } from "@/lib/owner-auth";
import { getOrgTrackingId, getUserTrackingId } from "@/lib/tracking-id";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageOrganization(user.activeOrgRole)) {
    return NextResponse.json({ error: "Only organization owners and admins can view billing." }, { status: 403 });
  }

  const org = await prisma.organization.findUnique({
    where: { id: user.activeOrg.id },
    select: {
      id: true,
      name: true,
      planTier: true,
      creditBalance: true,
      monthlyDocLimit: true,
      docsSentThisMonth: true,
      billingCycleResetAt: true,
      storageUsedBytes: true,
      storageLimitBytes: true,
      razorpaySubscriptionId: true,
      gstin: true,
    },
  });

  if (!org) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  const transactions = await prisma.creditTransaction.findMany({
    where: { organizationId: org.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      type: true,
      amount: true,
      balanceAfter: true,
      referenceId: true,
      description: true,
      createdAt: true,
    },
  });

  const isOwner = isPlatformOwner(user);
  const plan = getPlanConfig(isOwner ? "ENTERPRISE" : org.planTier);

  return NextResponse.json({
    isSuperAdmin: isOwner,
    tracking: {
      userTrackingId: getUserTrackingId(user.id),
      orgTrackingId: getOrgTrackingId(org.id),
    },
    plan: {
      id: plan.id,
      name: isOwner ? "Super Admin (Unlimited)" : plan.name,
      priceInr: isOwner ? null : plan.priceInr,
      priceLabel: isOwner ? "Unlimited Platform Access" : plan.priceLabel,
      monthlyDocLimit: isOwner ? -1 : org.monthlyDocLimit,
      storageLabel: isOwner ? "Unlimited" : plan.storageLabel,
    },
    usage: {
      creditBalance: org.creditBalance,
      docsSentThisMonth: org.docsSentThisMonth,
      storageUsedBytes: Number(org.storageUsedBytes),
      storageLimitBytes: Number(org.storageLimitBytes),
      renewalDate: org.billingCycleResetAt ? org.billingCycleResetAt.toISOString() : null,
      hasActiveSubscription: Boolean(org.razorpaySubscriptionId),
    },
    transactions: transactions.map((tx) => ({
      ...tx,
      createdAt: tx.createdAt.toISOString(),
      invoiceUrl:
        tx.type === "SUBSCRIPTION_RENEWAL" || tx.type === "TOP_UP_PURCHASE"
          ? `/api/billing/invoice/${tx.id}`
          : null,
    })),
  });
}
