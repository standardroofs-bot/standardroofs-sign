import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TRIAL_DAYS } from "@/lib/entitlements";

export async function POST(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = req.headers.get("authorization") || "";
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const now = new Date();
  const fallbackCutoff = new Date(now.getTime() - TRIAL_DAYS * 24 * 60 * 60 * 1000);

  const freeOrgs = await prisma.organization.findMany({
    where: { planTier: "FREE" },
    select: { id: true, createdAt: true, trialStartedAt: true, trialEndsAt: true },
  });

  let activeTrials = 0;
  let expiredTrials = 0;

  for (const org of freeOrgs) {
    const started = org.trialStartedAt || org.createdAt;
    const ends = org.trialEndsAt || new Date(started.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
    if (!org.trialStartedAt || !org.trialEndsAt) {
      await prisma.organization.update({
        where: { id: org.id },
        data: { trialStartedAt: started, trialEndsAt: ends },
      });
    }
    if (ends.getTime() > now.getTime() && org.createdAt.getTime() > fallbackCutoff.getTime()) {
      activeTrials++;
    } else {
      expiredTrials++;
    }
  }

  return NextResponse.json({
    ok: true,
    checked: freeOrgs.length,
    activeTrials,
    expiredTrials,
    timestamp: now.toISOString(),
  });
}
