import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlanConfig } from "@/lib/plans";
import { getTrialStatus } from "@/lib/entitlements";
import AppShell from "@/components/AppShell";
import DashboardClient from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ view?: string; q?: string }>;
}) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    redirect("/login");
  }

  const sp = (await searchParams) || {};
  const initialView = sp.view === "documents" ? "documents" : "dashboard";
  const initialSearch = typeof sp.q === "string" ? sp.q : "";

  const [requests, templateCount] = await Promise.all([
    prisma.signatureRequest.findMany({
      where: { organizationId: user.activeOrg.id },
      orderBy: { createdAt: "desc" },
      include: {
        signers: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            role: true,
            name: true,
            email: true,
            phone: true,
            status: true,
            token: true,
          },
        },
      },
    }),
    prisma.template.count({
      where: { organizationId: user.activeOrg.id },
    }),
  ]);

  const serialized = requests.map((r) => ({
    id: r.id,
    title: r.title,
    projectName: r.projectName,
    category: r.category,
    status: r.status === "PENDING" ? "PENDING_SIGNATURE" : r.status === "PARTIAL" ? "PARTIALLY_SIGNED" : r.status === "DECLINED" || r.status === "VOIDED" ? "REJECTED" : r.status,
    hasSignedPdf: Boolean(r.signedPdfPath),
    createdAt: r.createdAt.toISOString(),
    completedAt: r.completedAt ? r.completedAt.toISOString() : null,
    signers: r.signers,
  }));

  const planConfig = getPlanConfig(user.activeOrg.planTier);
  const trialStatus = getTrialStatus(
    user.activeOrg.createdAt ?? null,
    user.activeOrg.planTier,
    user.role
  );

  return (
    <AppShell user={user}>
      <DashboardClient
        requests={serialized}
        templateCount={templateCount}
        creditBalance={user.activeOrg.creditBalance}
        planName={user.role === "SUPER_ADMIN" ? "Super Admin" : planConfig.name}
        planTier={user.role === "SUPER_ADMIN" ? "ENTERPRISE" : planConfig.id}
        userId={user.id}
        userName={user.name}
        userRole={user.role}
        initialView={initialView}
        initialSearch={initialSearch}
        trialActive={trialStatus.isTrialActive}
        trialExpired={trialStatus.isTrialExpired}
        trialDaysRemaining={trialStatus.daysRemaining}
      />
    </AppShell>
  );
}

