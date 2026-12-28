import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { verifySessionToken } from "./session-token";
export { createSessionToken, verifySessionToken } from "./session-token";
export type { SessionPayload } from "./session-token";

const SESSION_COOKIE = "sr_sign_session";

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      activeOrgId: true,
      sessionVersion: true,
      memberships: {
        include: {
          organization: { select: {
            id: true, name: true, slug: true, plan: true, planTier: true, publicBaseUrl: true,
            storageQuotaBytes: true, storageUsedBytes: true, storageLimitBytes: true,
            monthlyDocLimit: true, docsSentThisMonth: true, creditBalance: true, createdAt: true,
          } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!user) return null;
  if (user.sessionVersion !== payload.sessionVersion) return null;

  const activeMembership =
    user.memberships.find((m) => m.organizationId === user.activeOrgId) ||
    user.memberships[0] ||
    null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title,
    activeOrg: activeMembership ? activeMembership.organization : null,
    activeOrgRole: activeMembership ? activeMembership.role : "MEMBER",
    organizations: user.memberships.map((m) => ({
      id: m.organization.id,
      name: m.organization.name,
      slug: m.organization.slug,
      plan: m.organization.plan,
      role: m.role,
    })),
  };
}

export { userCanAccessOrganization } from "./organization-access";

