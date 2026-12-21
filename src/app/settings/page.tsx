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
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Account Profile</h2>
            <p className="mt-1 text-sm text-slate-600">Your persistent Standard eSignature identity linked to billing, credits, and agreements.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
            {account?.googleSubject ? "Google Sign-In Linked" : "Email & Password"}
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">User ID</div>
            <div className="mt-1 font-mono text-xs font-bold text-slate-900 break-all">{user.id}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Name</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">{user.name}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Email</div>
            <div className="mt-1 text-sm font-semibold text-slate-900 break-all">{user.email}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Login Provider</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">{account?.googleSubject ? "Google" : "Email / Password"}</div>
          </div>
        </div>
        {!account?.googleSubject && (
          <a className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0B57FF] hover:bg-[#0846d4] px-4 py-2 text-sm font-semibold text-white transition" href="/api/auth/google/start?link=1">
            Link Google account
          </a>
        )}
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
