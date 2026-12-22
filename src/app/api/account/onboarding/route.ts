import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const accountType = body.accountType === "BUSINESS" ? "BUSINESS" : "PERSONAL";
    const name = String(body.name || "").trim().slice(0, 120);
    const workspaceName = String(body.workspaceName || "").trim().slice(0, 120);
    const mobileNumber = String(body.mobileNumber || "").trim().slice(0, 24);
    const password = String(body.password || "");

    if (!name) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (accountType === "BUSINESS" && !workspaceName) {
      return NextResponse.json({ error: "Please enter your company or workspace name." }, { status: 400 });
    }
    if (password && password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters long." }, { status: 400 });
    }

    const passwordHash = password ? await bcrypt.hash(password, 12) : undefined;

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          name,
          mobileNumber,
          accountType,
          title: accountType === "BUSINESS" ? "Admin" : "Personal",
          ...(passwordHash ? { passwordHash } : {}),
        },
      });

      await tx.organization.update({
        where: { id: user.activeOrg!.id },
        data: {
          name: workspaceName || `${name} (Workspace)`,
          accountType,
          mobileNumber,
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Onboarding setup error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Could not save account setup." }, { status: 500 });
  }
}
