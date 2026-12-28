import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canManageOrganization } from "@/lib/organization-access";
import { hasFeature, planUpgradeErrorResponse } from "@/lib/entitlements";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.activeOrg || !canManageOrganization(user.activeOrgRole)) {
    return NextResponse.json({ error: "Workspace administrator access required" }, { status: 403 });
  }

  // Active Organization or default settings
  const org = user.activeOrg
    ? await prisma.organization.findUnique({ where: { id: user.activeOrg.id } })
    : null;
  const settings = user.role === "SUPER_ADMIN" ? await prisma.companySettings.findUnique({
    where: { id: "default" },
  }) : null;

  // Get users belonging to active organization
  let users: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    title: string;
    createdAt: Date;
  }> = [];

  if (user.activeOrg?.id) {
    const memberships = await prisma.membership.findMany({
      where: { organizationId: user.activeOrg.id },
      include: {
        user: { select: { id: true, name: true, email: true, role: true, title: true, createdAt: true } },
      },
      orderBy: { createdAt: "asc" },
    });
    users = memberships.map((m) => ({
      ...m.user,
      role: m.role,
    }));
  } else {
    users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, title: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });
  }

  const combinedSettings = {
    companyName: org?.name || settings?.companyName || "Standard e-Sign",
    tagline: org?.tagline || settings?.tagline || "Document Signing & Approvals",
    website: org?.website || settings?.website || "https://www.standardesign.in",
    email: org?.email || settings?.email || "",
    phone: org?.phone || settings?.phone || "",
    address: org?.address || settings?.address || "",
    accentColor: org?.accentColor || settings?.accentColor || "#991B1B",
    publicBaseUrl: org?.publicBaseUrl || settings?.publicBaseUrl || "",
    smtpHost: org?.smtpHost || settings?.smtpHost || "",
    smtpPort: org?.smtpPort || settings?.smtpPort || 587,
    smtpUser: org?.smtpUser || settings?.smtpUser || "",
    smtpPass: (org?.smtpPass || settings?.smtpPass) ? "••••••••" : "",
    smtpFrom: org?.smtpFrom || settings?.smtpFrom || "",
    whatsappWebhookUrl: org?.whatsappWebhookUrl || settings?.whatsappWebhookUrl || "",
    whatsappPhoneNumberId: org?.whatsappPhoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID || "",
    whatsappBusinessAccountId: org?.whatsappBusinessAccountId || process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "",
    whatsappApiToken: (org?.whatsappApiToken || process.env.WHATSAPP_API_TOKEN || process.env.WHATSAPP_CLOUD_API_TOKEN) ? "••••••••" : "",
    smsWebhookUrl: org?.smsWebhookUrl || settings?.smsWebhookUrl || "",
    fast2smsApiKey: (org?.fast2smsApiKey || settings?.fast2smsApiKey) ? "••••••••" : "",
    googleMapsApiKey: "",
  };

  return NextResponse.json({
    settings: combinedSettings,
    users,
  });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg || !canManageOrganization(user.activeOrgRole)) {
    return NextResponse.json({ error: "Workspace administrator access required" }, { status: 403 });
  }

  const body = await req.json();

  if (body.action === "add_user") {
    const activeMembership = user.activeOrg
      ? await prisma.membership.findUnique({
          where: {
            userId_organizationId: {
              userId: user.id,
              organizationId: user.activeOrg.id,
            },
          },
        })
      : null;

    const isAdmin = canManageOrganization(activeMembership?.role);

    if (!isAdmin) {
      return NextResponse.json({ error: "Admin role required to add team members." }, { status: 403 });
    }
    if (!hasFeature(user.activeOrg?.planTier, "team_workspace", user.role, user.activeOrg?.createdAt)) {
      return planUpgradeErrorResponse("team_workspace");
    }

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const title = String(body.title || "Team Member").trim();
    const role = body.role === "ADMIN" ? "ADMIN" : "STAFF";

    if (!name || !email || password.length < 12) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 12 chars) are required." },
        { status: 400 }
      );
    }

    let existingUser = await prisma.user.findUnique({ where: { email } });

    if (!existingUser) {
      const passwordHash = await bcrypt.hash(password, 12);
      existingUser = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role,
          title,
          activeOrgId: user.activeOrg?.id || null,
        },
      });
    }

    if (user.activeOrg?.id) {
      const existingMembership = await prisma.membership.findUnique({
        where: {
          userId_organizationId: {
            userId: existingUser.id,
            organizationId: user.activeOrg.id,
          },
        },
      });

      if (existingMembership) {
        return NextResponse.json(
          { error: "This user is already a member of your organization." },
          { status: 409 }
        );
      }

      await prisma.membership.create({
        data: {
          userId: existingUser.id,
          organizationId: user.activeOrg.id,
          role: role === "ADMIN" ? "ADMIN" : "MEMBER",
        },
      });
    }

    return NextResponse.json(
      {
        user: {
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          role,
          title: existingUser.title,
          createdAt: existingUser.createdAt,
        },
      },
      { status: 201 }
    );
  }

  const companyName = String(body.companyName || "").trim();
  const tagline = String(body.tagline || "").trim();
  const website = String(body.website || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const address = String(body.address || "").trim();
  const publicBaseUrl = String(body.publicBaseUrl || "").trim().replace(/\/+$/, "");
  const smtpHost = String(body.smtpHost || "").trim();
  const smtpPort = Number(body.smtpPort || 587);
  const smtpUser = String(body.smtpUser || "").trim();
  const smtpFrom = String(body.smtpFrom || "").trim();
  const whatsappWebhookUrl = String(body.whatsappWebhookUrl || "").trim();
  const smsWebhookUrl = String(body.smsWebhookUrl || "").trim();
  const fast2smsApiKey = String(body.fast2smsApiKey || "").trim();

  const orgUpdate: Record<string, any> = {};
  if (companyName) orgUpdate.name = companyName;
  if (Object.hasOwn(body, "tagline")) orgUpdate.tagline = tagline;
  if (Object.hasOwn(body, "website")) orgUpdate.website = website;
  if (Object.hasOwn(body, "email")) orgUpdate.email = email;
  if (Object.hasOwn(body, "phone")) orgUpdate.phone = phone;
  if (Object.hasOwn(body, "address")) orgUpdate.address = address;
  if (Object.hasOwn(body, "publicBaseUrl")) orgUpdate.publicBaseUrl = publicBaseUrl;
  if (Object.hasOwn(body, "smtpHost")) orgUpdate.smtpHost = smtpHost;
  if (Object.hasOwn(body, "smtpPort")) orgUpdate.smtpPort = smtpPort;
  if (Object.hasOwn(body, "smtpUser")) orgUpdate.smtpUser = smtpUser;
  if (Object.hasOwn(body, "smtpFrom")) orgUpdate.smtpFrom = smtpFrom;
  if (Object.hasOwn(body, "whatsappWebhookUrl")) orgUpdate.whatsappWebhookUrl = whatsappWebhookUrl;
  if (Object.hasOwn(body, "whatsappPhoneNumberId")) {
    orgUpdate.whatsappPhoneNumberId = String(body.whatsappPhoneNumberId ?? "").trim();
  }
  if (Object.hasOwn(body, "whatsappBusinessAccountId")) {
    orgUpdate.whatsappBusinessAccountId = String(body.whatsappBusinessAccountId ?? "").trim();
  }
  if (Object.hasOwn(body, "whatsappApiToken")) {
    const whatsappApiToken = String(body.whatsappApiToken ?? "").trim();
    if (whatsappApiToken !== "••••••••") orgUpdate.whatsappApiToken = whatsappApiToken;
  }
  if (Object.hasOwn(body, "smsWebhookUrl")) orgUpdate.smsWebhookUrl = smsWebhookUrl;
  if (fast2smsApiKey && fast2smsApiKey !== "••••••••") orgUpdate.fast2smsApiKey = fast2smsApiKey;

  if (body.smtpPass && body.smtpPass !== "••••••••") {
    orgUpdate.smtpPass = String(body.smtpPass);
  }

  if (user.activeOrg?.id) {
    await prisma.organization.update({
      where: { id: user.activeOrg.id },
      data: orgUpdate,
    });
  }

  return NextResponse.json({ ok: true });
}
