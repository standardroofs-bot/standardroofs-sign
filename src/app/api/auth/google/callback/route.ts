import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createSessionToken, getSessionUser, setSessionCookie } from "@/lib/auth";
import { PLANS } from "@/lib/plans";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { canUseGoogleIdentity } from "@/lib/google-link-policy";
import { getPublicOrigin } from "@/lib/public-origin";

type GoogleProfile = { sub?: string; email?: string; email_verified?: boolean | string; name?: string; aud?: string; iss?: string };

export async function GET(req: Request) {
  const url = new URL(req.url);
  const publicOrigin = getPublicOrigin(req);
  const fail = (reason: string, stepName: string, status: number, errorCode: string, message: string) => {
    console.error("[GOOGLE_OAUTH_ERROR]", stepName, JSON.stringify({ status, errorCode, message, publicOrigin }));
    return NextResponse.redirect(new URL(`/login?error=${reason}`, publicOrigin));
  };
  try {
    const jar = await cookies();
    const state = url.searchParams.get("state");
    if (!state || state !== jar.get("sr_google_state")?.value) return fail("google-state", "state_mismatch", 400, "invalid_state", "State cookie missing or mismatched");
    const linking = jar.get("sr_google_link")?.value === state;
    const linkingUser = linking ? await getSessionUser() : null;
    if (linking && !linkingUser) return fail("google-link-required", "link_auth", 401, "link_required", "Active session required to link Google");
    const code = url.searchParams.get("code");
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
    if (!code || !clientId || !clientSecret) return fail("google-unconfigured", "env_check", 500, "missing_env", `code=${Boolean(code)} clientId=${Boolean(clientId)} clientSecret=${Boolean(clientSecret)}`);
    const redirectUri = new URL("/api/auth/google/callback", publicOrigin).toString().replace(/\/+$/, "");
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }), cache: "no-store" });
    if (!tokenResponse.ok) {
      const errBody = await tokenResponse.text().catch(() => "");
      let errCode = "unknown";
      let errDesc = "Token exchange failed";
      try {
        const parsed = JSON.parse(errBody) as { error?: string; error_description?: string };
        errCode = String(parsed.error || "unknown");
        errDesc = String(parsed.error_description || errDesc);
      } catch {}
      return fail("google-failed", "token_exchange", tokenResponse.status, errCode, `${errDesc} | redirectUri=${redirectUri}`);
    }
    const token = await tokenResponse.json() as { id_token?: string };
    if (!token.id_token) return fail("google-failed", "token_parse", 502, "missing_id_token", "Google token response omitted id_token");
    const infoResponse = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token.id_token)}`, { cache: "no-store" });
    if (!infoResponse.ok) return fail("google-failed", "tokeninfo", infoResponse.status, "tokeninfo_failed", "Google tokeninfo verification failed");
    const profile = await infoResponse.json() as GoogleProfile;
    const emailVerified = profile.email_verified === true || profile.email_verified === "true";
    if (profile.aud !== clientId || !["accounts.google.com", "https://accounts.google.com"].includes(profile.iss || "") || !emailVerified || !profile.email || !profile.sub) {
      return fail("google-failed", "profile_validation", 401, "invalid_profile", `audMatch=${profile.aud === clientId} iss=${profile.iss || ""} verified=${String(profile.email_verified)}`);
    }
    const email = profile.email.toLowerCase();
    let user = await prisma.user.findFirst({ where: { OR: [{ googleSubject: profile.sub }, { email }] } });
    let isNewUser = false;
    if (linking && !user) return fail("google-link-required", "link_lookup", 404, "user_not_found", "No existing user found to link");
    if (!user) {
      const name = profile.name?.trim().slice(0, 120) || email.split("@")[0] || "New customer";
      const companyName = `${name} (Workspace)`;
      const slugBase = companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "workspace";
      const slug = `${slugBase}-${crypto.randomBytes(3).toString("hex")}`;
      const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString("base64url"), 12);
      const plan = PLANS.FREE;
      const resetDate = new Date();
      resetDate.setMonth(resetDate.getMonth() + 1);
      try {
        const created = await prisma.$transaction(async (tx) => {
          const org = await tx.organization.create({
            data: {
              name: companyName, slug, email, accountType: "PERSONAL", planTier: plan.id,
              storageLimitBytes: plan.storageLimitBytes, monthlyDocLimit: plan.monthlyDocLimit,
              creditBalance: 10, billingCycleResetAt: resetDate, plan: "STARTER_10GB",
              storageQuotaBytes: plan.storageLimitBytes,
            },
          });
          const newUser = await tx.user.create({
            data: {
              name, email, accountType: "PERSONAL", passwordHash, googleSubject: profile.sub,
              role: "ADMIN", title: "Personal", activeOrgId: org.id,
              memberships: { create: { organizationId: org.id, role: "OWNER" } },
            },
          });
          await tx.creditTransaction.create({
            data: {
              organizationId: org.id, type: "INITIAL_GRANT", amount: 10, balanceAfter: 10,
              referenceId: `initial:${org.id}`, description: "10 free document credits granted on account creation",
            },
          });
          return newUser;
        });
        user = created;
        isNewUser = true;
      } catch (createErr) {
        // A concurrent OAuth callback may have created the same verified email first.
        user = await prisma.user.findUnique({ where: { email } });
        if (!user) return fail("google-failed", "user_create", 500, "db_create_failed", createErr instanceof Error ? createErr.message : "unknown");
      }
    }
    // Recheck after creation too: another request may have created the email concurrently.
    if (!canUseGoogleIdentity(user, profile.sub, email, linkingUser?.id ?? null)) return fail("google-link-required", "identity_policy", 403, "link_policy_denied", "Account exists with password login");
    if (!user.googleSubject) {
      const linked = await prisma.user.updateMany({ where: { id: user.id, googleSubject: null }, data: { googleSubject: profile.sub } });
      if (linked.count !== 1) {
        user = await prisma.user.findUnique({ where: { id: user.id } });
        if (!user || user.googleSubject !== profile.sub) return fail("google-failed", "subject_link", 409, "link_conflict", "Google subject conflict");
      } else {
        user = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
      }
    }
    const session = createSessionToken({ userId: user.id, email: user.email, role: user.role, sessionVersion: user.sessionVersion });
    await setSessionCookie(session);
    console.info("[google-oauth] success", { userId: user.id, linking, isNewUser, publicOrigin });
    const destination = linking ? "/settings?google=linked" : isNewUser ? "/onboarding" : "/dashboard";
    const response = NextResponse.redirect(new URL(destination, publicOrigin));
    for (const name of ["sr_google_state", "sr_google_link"]) response.cookies.set(name, "", { path: "/api/auth/google", maxAge: 0 });
    return response;
  } catch (err) {
    return fail("google-failed", "unexpected_exception", 500, "exception", err instanceof Error ? err.message : "unknown");
  }
}
