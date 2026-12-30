import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { PLANS, PlanTier } from "@/lib/plans";
import { getOrgTrackingId, getUserTrackingId } from "@/lib/tracking-id";
import { isPlatformSuperAdmin } from "@/lib/organization-access";

// Security Gate: Super Admin only
async function checkSuperAdmin() {
  const user = await getSessionUser();
  if (!isPlatformSuperAdmin(user)) {
    return null;
  }
  return user;
}

export async function GET() {
  const admin = await checkSuperAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Access Denied: Super Admin role required." }, { status: 403 });
  }

  // Aggregate Platform-wide Metrics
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

    const ownerMembership = org.memberships.find((m) => m.role === "OWNER") || org.memberships[0];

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
      owner: ownerMembership ? {
        name: ownerMembership.user.name,
        email: ownerMembership.user.email,
        trackingId: getUserTrackingId(ownerMembership.user.id),
      } : null,
      createdAt: org.createdAt.toISOString(),
    };
  });

  return NextResponse.json({
    metrics: {
      totalOrganizations,
      activeOrganizations,
      totalUsers,
      totalRequests,
      completedRequests,
      totalStorageBytes: totalStorageBytes.toString(),
      estimatedMRR,
      tierCount,
    },
    organizations: serializedOrgs,
  });
}

export async function PATCH(req: Request) {
  const admin = await checkSuperAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Access Denied: Super Admin role required." }, { status: 403 });
  }

  const body = await req.json();
  const orgId = String(body.organizationId || "").trim();
  const action = String(body.action || "").trim();

  if (!orgId) {
    return NextResponse.json({ error: "Organization ID is required." }, { status: 400 });
  }

  if (action === "update_plan") {
    const newTier = (body.planTier || "FREE").toUpperCase() as PlanTier;
    const planConfig = PLANS[newTier] || PLANS.FREE;

    const updated = await prisma.organization.update({
      where: { id: orgId },
      data: {
        planTier: newTier,
        monthlyDocLimit: body.monthlyDocLimit !== undefined ? Number(body.monthlyDocLimit) : planConfig.monthlyDocLimit,
        storageLimitBytes: body.storageLimitBytes !== undefined ? BigInt(body.storageLimitBytes) : planConfig.storageLimitBytes,
      },
    });

    return NextResponse.json({
      ok: true,
      organization: { ...updated, storageLimitBytes: updated.storageLimitBytes.toString() },
    });
  }

  if (action === "update_status") {
    const status = body.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE";
    const updated = await prisma.organization.update({
      where: { id: orgId },
      data: { status },
    });
    return NextResponse.json({ ok: true, status: updated.status });
  }

  if (action === "save_notes") {
    const adminNotes = String(body.adminNotes || "").trim();
    await prisma.organization.update({
      where: { id: orgId },
      data: { adminNotes },
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "reset_usage") {
    await prisma.organization.update({
      where: { id: orgId },
      data: { docsSentThisMonth: 0 },
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "set_user_password") {
    const targetUserId = String(body.userId || "").trim();
    const newPassword = String(body.password || "");
    if (!targetUserId || newPassword.length < 12) {
      return NextResponse.json(
        { error: "Valid userId and password (min 12 chars) are required." },
        { status: 400 }
      );
    }

    const membership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: targetUserId,
          organizationId: orgId,
        },
      },
    });
    if (!membership) {
      return NextResponse.json({ error: "User is not a member of this organization." }, { status: 404 });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: targetUserId },
      data: { passwordHash, sessionVersion: { increment: 1 } },
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid action." }, { status: 400 });
}

export async function POST(req: Request) {
  const admin = await checkSuperAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Access Denied: Super Admin role required." }, { status: 403 });
  }

  const body = await req.json();
  const action = String(body.action || "create_user").trim();

  if (action !== "create_user") {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const title = String(body.title || "Member").trim() || "Member";
  const platformRole = ["SUPER_ADMIN", "ADMIN", "STAFF"].includes(String(body.role || "").toUpperCase())
    ? String(body.role).toUpperCase()
    : "ADMIN";
  const orgMode = body.orgMode === "NEW" ? "NEW" : "EXISTING";

  if (!name || !email || !email.includes("@") || password.length < 12) {
    return NextResponse.json(
      { error: "Name, valid email ID, and password (min 12 characters) are required." },
      { status: 400 }
    );
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json(
      { error: "A user with this email ID already exists." },
      { status: 409 }
    );
  }

  let targetOrgId = String(body.organizationId || "").trim();
  let targetOrgName = "";

  if (orgMode === "NEW") {
    const newOrgName = String(body.newOrgName || "").trim();
    if (!newOrgName) {
      return NextResponse.json(
        { error: "New workspace/company name is required." },
        { status: 400 }
      );
    }

    const planTier = (String(body.planTier || "PRO").toUpperCase()) as PlanTier;
    const planConfig = PLANS[planTier] || PLANS.PRO;
    const baseSlug =
      newOrgName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32) || "workspace";
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    const resetDate = new Date();
    resetDate.setMonth(resetDate.getMonth() + 1);

    const org = await prisma.organization.create({
      data: {
        name: newOrgName,
        slug,
        email,
        planTier: planConfig.id,
        storageLimitBytes: planConfig.storageLimitBytes,
        monthlyDocLimit: planConfig.monthlyDocLimit,
        billingCycleResetAt: resetDate,
        plan:
          planConfig.id === "PRIVATE_VAULT"
            ? "VAULT_5TB"
            : planConfig.id === "ENTERPRISE"
            ? "ENTERPRISE_1TB"
            : planConfig.id === "PRO"
            ? "PRO_100GB"
            : "STARTER_10GB",
        storageQuotaBytes: planConfig.storageLimitBytes,
      },
    });
    targetOrgId = org.id;
    targetOrgName = org.name;
  } else {
    if (!targetOrgId) {
      return NextResponse.json({ error: "Select an organization workspace." }, { status: 400 });
    }
    const existingOrg = await prisma.organization.findUnique({ where: { id: targetOrgId } });
    if (!existingOrg) {
      return NextResponse.json({ error: "Target organization not found." }, { status: 404 });
    }
    targetOrgName = existingOrg.name;
  }

  const orgRole = ["OWNER", "ADMIN", "MEMBER"].includes(String(body.orgRole || "").toUpperCase())
    ? String(body.orgRole).toUpperCase()
    : orgMode === "NEW"
    ? "OWNER"
    : "MEMBER";

  const passwordHash = await bcrypt.hash(password, 12);
  const createdUser = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: platformRole,
      title,
      activeOrgId: targetOrgId,
      memberships: {
        create: {
          organizationId: targetOrgId,
          role: orgRole,
        },
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
    },
  });

  return NextResponse.json({
    ok: true,
    user: createdUser,
    organization: { id: targetOrgId, name: targetOrgName, orgRole },
  });
}

export async function DELETE(req: Request) {
  const admin = await checkSuperAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Access Denied: Super Admin role required." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("id");

  if (!orgId) {
    return NextResponse.json({ error: "Organization ID is required." }, { status: 400 });
  }

  // Prevent deleting the primary root organization
  if (orgId === "org_standard_roofs") {
    return NextResponse.json({ error: "Cannot delete the primary root organization." }, { status: 400 });
  }

  await prisma.organization.delete({
    where: { id: orgId },
  });

  return NextResponse.json({ ok: true });
}
