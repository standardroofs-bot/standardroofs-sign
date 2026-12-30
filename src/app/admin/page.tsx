import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/AppShell";
import AdminDashboardClient from "@/components/AdminDashboardClient";
import { PLANS, PlanTier } from "@/lib/plans";
import { isPlatformOwner } from "@/lib/owner-auth";
import { getOrgTrackingId, getUserTrackingId } from "@/lib/tracking-id";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();

  // Strict Security Gate: Super Admin / Platform Owner only
  if (!user || !isPlatformOwner(user)) {
    redirect("/dashboard");
  }

  const [
    totalOrganizations,
    activeOrganizations,
    totalUsers,
    totalRequests,
    completedRequests,
    organizations,
  ] = await Promise.all([
    prisma.organization.count(),
    prisma.organization.count({ where: { status: "ACTIVE" } }),
    prisma.user.count(),
    prisma.signatureRequest.count(),
    prisma.signatureRequest.count({ where: { status: "COMPLETED" } }),
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        email: true,
        phone: true,
        accountType: true,
        status: true,
        planTier: true,
        monthlyDocLimit: true,
        docsSentThisMonth: true,
        storageUsedBytes: true,
        storageLimitBytes: true,
        isEnterpriseDedicated: true,
        adminNotes: true,
        createdAt: true,
        memberships: {
          select: {
            role: true,
            user: { select: { id: true, name: true, email: true, role: true, title: true } },
          },
        },
        _count: {
          select: { requests: true, templates: true },
        },
      },
    }),
  ]);

  let totalStorageBytes = BigInt(0);
  let estimatedMRR = 0;
  const tierCount = { FREE: 0, PRO: 0, BUSINESS: 0, BUSINESS_PRO: 0, ENTERPRISE: 0, PRIVATE_VAULT: 0 };

  const serializedOrgs = organizations.map((org) => {
    const usedBytes = org.storageUsedBytes ?? BigInt(0);
    totalStorageBytes += usedBytes;

    const tier = (org.planTier || "FREE").toUpperCase() as PlanTier;
    if (tier === "PRO") {
      estimatedMRR += PLANS.PRO.priceInr ?? 0;
      tierCount.PRO++;
    } else if (tier === "BUSINESS") {
      tierCount.BUSINESS++;
    } else if (tier === "BUSINESS_PRO") {
      tierCount.BUSINESS_PRO++;
    } else if (tier === "ENTERPRISE") {
      estimatedMRR += PLANS.ENTERPRISE.priceInr ?? 0;
      tierCount.ENTERPRISE++;
    } else if (tier === "PRIVATE_VAULT") {
      estimatedMRR += PLANS.PRIVATE_VAULT.priceInr ?? 0;
      tierCount.PRIVATE_VAULT++;
    } else {
      tierCount.FREE++;
    }

    const ownerMembership =
      org.memberships.find((m) => m.role === "OWNER") || org.memberships[0];

    return {
      id: org.id,
      trackingId: getOrgTrackingId(org.id),
      name: org.name,
      slug: org.slug,
      email: org.email,
      phone: org.phone,
      accountType: org.accountType,
      status: org.status || "ACTIVE",
      planTier: org.planTier || "FREE",
      monthlyDocLimit: org.monthlyDocLimit,
      docsSentThisMonth: org.docsSentThisMonth,
      storageUsedBytes: usedBytes.toString(),
      storageLimitBytes: (org.storageLimitBytes ?? BigInt(1073741824)).toString(),
      isEnterpriseDedicated: org.isEnterpriseDedicated ?? false,
      adminNotes: org.adminNotes || "",
      totalRequests: org._count.requests,
      totalTemplates: org._count.templates,
      memberCount: org.memberships.length,
      members: org.memberships.map((m) => ({
        id: m.user.id,
        name: m.user.name,
        email: m.user.email,
        role: m.user.role,
        title: m.user.title,
        orgRole: m.role,
      })),
      owner: ownerMembership
        ? {
            name: ownerMembership.user.name,
            email: ownerMembership.user.email,
            trackingId: getUserTrackingId(ownerMembership.user.id),
          }
        : null,
      createdAt: org.createdAt.toISOString(),
    };
  });

  return (
    <AppShell user={user}>
      <AdminDashboardClient
        initialMetrics={{
          totalOrganizations,
          activeOrganizations,
          totalUsers,
          totalRequests,
          completedRequests,
          totalStorageBytes: totalStorageBytes.toString(),
          estimatedMRR,
          tierCount,
        }}
        initialOrganizations={serializedOrgs}
      />
    </AppShell>
  );
}
