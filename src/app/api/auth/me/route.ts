import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: { ...user, activeOrg: user.activeOrg ? {
    id: user.activeOrg.id, name: user.activeOrg.name, slug: user.activeOrg.slug,
    plan: user.activeOrg.plan, planTier: user.activeOrg.planTier, creditBalance: user.activeOrg.creditBalance,
  } : null } });
}

