import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { isPlatformSuperAdmin } from "@/lib/organization-access";

export async function GET() {
  const user = await getSessionUser();
  if (!isPlatformSuperAdmin(user)) {
    return NextResponse.json({ error: "Access denied: Super Admin role required." }, { status: 403 });
  }
  const inquiries = await prisma.contactInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return NextResponse.json({ inquiries });
}
