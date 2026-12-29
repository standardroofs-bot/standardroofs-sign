import crypto from 'node:crypto';
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { PLANS } from "@/lib/plans";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const accountType = body.accountType === "PERSONAL" || body.accountType === "INDIVIDUAL" ? "PERSONAL" : "BUSINESS";
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const mobileRaw = String(body.mobileNumber || body.phone || "").trim();
    const cleanedDigits = mobileRaw.replace(/\D/g, "");
    const mobileNumber = mobileRaw.startsWith("+")
      ? `+${cleanedDigits}`
      : cleanedDigits
        ? `+${cleanedDigits}`
        : "";
    const gstin = String(body.gstin || "").trim().toUpperCase();
    const designation = String(body.designation || "").trim().slice(0, 80);
    const cityState = String(body.cityState || "").trim().slice(0, 120);

    let companyName = String(body.companyName || "").trim();
    if (accountType === "PERSONAL") {
      companyName = `${name || "Personal"} (Workspace)`;
    }

    if (!name || !email || password.length < 12) {
      return NextResponse.json(
        { error: "Your name, email, and a password of at least 12 characters are required." },
        { status: 400 }
      );
    }

    if (accountType === "BUSINESS" && !companyName) {
      return NextResponse.json(
        { error: "Business / Company Name is required for organization accounts." },
        { status: 400 }
      );
    }

    if (!/^\+[1-9]\d{6,14}$/.test(mobileNumber)) {
      return NextResponse.json(
        { error: "Please enter a valid international phone number in E.164 format." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please Sign In." },
        { status: 409 }
      );
    }

    const baseSlug =
      companyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32) || "workspace";
    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;

    const passwordHash = await bcrypt.hash(password, 12);
    const freePlan = PLANS.FREE;

    // Reset date 1 month from now & 14-day full-access trial window
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const resetDate = new Date();
    resetDate.setMonth(resetDate.getMonth() + 1);

    const initialCredits = 10;
    const { org, user } = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: companyName,
          slug,
          email,
          phone: mobileNumber,
          mobileNumber,
          address: accountType === "BUSINESS" ? cityState : "",
          accountType,
          gstin,
          planTier: freePlan.id,
          storageLimitBytes: freePlan.storageLimitBytes,
          monthlyDocLimit: freePlan.monthlyDocLimit,
          creditBalance: initialCredits,
          docsSentThisMonth: 0,
          billingCycleResetAt: resetDate,
          trialStartedAt: now,
          trialEndsAt,
          plan: "STARTER_10GB",
          storageQuotaBytes: freePlan.storageLimitBytes,
        },
      });

      const user = await tx.user.create({
        data: {
          name,
          email,
          mobileNumber,
          accountType,
          passwordHash,
          role: "ADMIN",
          title: accountType === "PERSONAL" ? "Personal" : designation || "Owner / MD",
          activeOrgId: org.id,
          memberships: {
            create: {
              organizationId: org.id,
              role: "OWNER",
            },
          },
        },
      });

      await tx.creditTransaction.create({
        data: {
          organizationId: org.id,
          type: "INITIAL_GRANT",
          amount: initialCredits,
          balanceAfter: initialCredits,
          referenceId: `initial:${org.id}`,
          description: "10 free document credits granted on account creation",
        },
      });

      return { org, user };
    });

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionVersion: user.sessionVersion,
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        user: { id: user.id, name: user.name, email: user.email, mobileNumber: user.mobileNumber },
        organization: { id: org.id, name: org.name, slug: org.slug, planTier: org.planTier, creditBalance: org.creditBalance },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Failed to create account workspace." },
      { status: 500 }
    );
  }
}
