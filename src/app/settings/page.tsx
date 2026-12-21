import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/AppShell";
import SettingsClient from "@/components/SettingsClient";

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
    prisma.user.findUnique({ where: { id: user.id }, select: { googleSubject: true } }),
    prisma.organization.findUnique({ where: { id: user.activeOrg.id } }),
  ]);
  const settings = user.role === "SUPER_ADMIN" ? globalSettings : null;

  const currentMembership = memberships.find((m) => m.userId === user.id);
  const activeRole = currentMembership?.role || user.role;

  const users = memberships.map((m) => ({
    id: m.user.id,
    name: m.user.name,
    email: m.user.email,
    role: m.role,
    title: m.user.title,
  }));

  return (
    <AppShell user={user}>
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Google sign in</h2>
        <p className="mt-1 text-sm text-slate-600">{account?.googleSubject ? "Google is linked to this account." : "Link a Google account with the same email to enable Google sign in."}</p>
        {!account?.googleSubject && <a className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white" href="/api/auth/google/start?link=1">Link Google account</a>}
      </section>
      {["OWNER", "ADMIN"].includes(activeRole) && <SettingsClient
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
      />}
    </AppShell>
  );
}
