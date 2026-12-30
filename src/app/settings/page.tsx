import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlanConfig } from "@/lib/plans";
import { hasFeature } from "@/lib/entitlements";
import AppShell from "@/components/AppShell";
import SettingsClient from "@/components/SettingsClient";
import AccountProfilePanel from "@/components/AccountProfilePanel";
import DeveloperIntegrationsPanel from "@/components/DeveloperIntegrationsPanel";
import AgreementTypesPanel from "@/components/AgreementTypesPanel";
import { UpgradeLockBanner } from "@/components/UpgradeLockBanner";
import { getOrgTrackingId, getUserTrackingId } from "@/lib/tracking-id";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    redirect("/login");
  }

  const [globalSettings, memberships, account, organization] = await Promise.all([
    prisma.companySettings.findUnique({ where: { id: "default" } }),
    prisma.membership.findMany({
      where: { organizationId: user.activeOrg.id },
      include: {
        user: { select: { id: true, name: true, email: true, role: true, title: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.findUnique({ where: { id: user.id }, select: { googleSubject: true, mobileNumber: true } }),
    prisma.organization.findUnique({
      where: { id: user.activeOrg.id },
      select: {
        id: true,
        name: true,
        tagline: true,
        website: true,
        email: true,
        phone: true,
        address: true,
        publicBaseUrl: true,
        smtpHost: true,
        smtpPort: true,
        smtpUser: true,
        smtpPass: true,
        smtpFrom: true,
        whatsappWebhookUrl: true,
        whatsappPhoneNumberId: true,
        whatsappBusinessAccountId: true,
        whatsappApiToken: true,
        smsWebhookUrl: true,
        fast2smsApiKey: true,
      },
    }),
  ]);
  const settings = user.role === "SUPER_ADMIN" ? globalSettings : null;

  const currentMembership = memberships.find((m) => m.userId === user.id);
  const activeRole = currentMembership?.role || user.role;
  const planConfig = getPlanConfig(user.activeOrg.planTier);
  const canManageTeam = hasFeature(
    user.activeOrg.planTier,
    "team_workspace",
    user.role,
    user.activeOrg.createdAt
  );
  const canUseApi = hasFeature(
    user.activeOrg.planTier,
    "api_limited",
    user.role,
    user.activeOrg.createdAt
  );

  const users = memberships.map((m) => ({
    id: m.user.id,
    name: m.user.name,
    email: m.user.email,
    role: m.role,
    title: m.user.title,
  }));

  const workspaceContent = ["OWNER", "ADMIN"].includes(activeRole) ? (
    <>
      {!canManageTeam && (
        <UpgradeLockBanner
          featureName="Multi-User Team Workspace & Roles"
          requiredPlanName="Business"
          description="Upgrade your workspace to invite colleagues with Owner, Admin, Member, and Viewer permissions."
        />
      )}
      <SettingsClient
        initialSettings={{
          companyName: organization?.name || settings?.companyName || "Standard eSignature",
          tagline: organization?.tagline || settings?.tagline || "Document Signing & Approvals",
          website: organization?.website || settings?.website || "",
          email: organization?.email || settings?.email || "",
          phone: organization?.phone || settings?.phone || "",
          address: organization?.address || settings?.address || "",
          publicBaseUrl: organization?.publicBaseUrl || settings?.publicBaseUrl || "",
          smtpHost: organization?.smtpHost || settings?.smtpHost || "",
          smtpPort: organization?.smtpPort || settings?.smtpPort || 587,
          smtpUser: organization?.smtpUser || settings?.smtpUser || "",
          smtpPass: (organization?.smtpPass || settings?.smtpPass) ? "••••••••" : "",
          smtpFrom: organization?.smtpFrom || settings?.smtpFrom || "",
          whatsappWebhookUrl: organization?.whatsappWebhookUrl || settings?.whatsappWebhookUrl || "",
          whatsappPhoneNumberId: organization?.whatsappPhoneNumberId || "",
          whatsappBusinessAccountId: organization?.whatsappBusinessAccountId || "",
          whatsappApiToken: organization?.whatsappApiToken ? "••••••••" : "",
          smsWebhookUrl: organization?.smsWebhookUrl || settings?.smsWebhookUrl || "",
          fast2smsApiKey: (organization?.fast2smsApiKey || settings?.fast2smsApiKey) ? "••••••••" : "",
        }}
        initialUsers={users}
        currentUserRole={activeRole}
      />
      <DeveloperIntegrationsPanel canUseApi={canUseApi} />
      <AgreementTypesPanel />
    </>
  ) : null;

  return (
    <AppShell user={user}>
      <AccountProfilePanel
        initialProfile={{
          id: user.id,
          userTrackingId: getUserTrackingId(user.id),
          orgTrackingId: getOrgTrackingId(user.activeOrg.id),
          name: user.name,
          email: user.email,
          mobileNumber: account?.mobileNumber || "",
          title: user.title,
          companyName: organization?.name || user.activeOrg.name,
          googleLinked: Boolean(account?.googleSubject),
          canManageBilling: ["OWNER", "ADMIN"].includes(activeRole) || user.role === "SUPER_ADMIN",
          planName: user.role === "SUPER_ADMIN" ? "All Access" : planConfig.name,
        }}
        workspaceContent={workspaceContent}
      />
    </AppShell>
  );
}
