import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSessionToken, getSessionUser, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      mobileNumber: true,
      title: true,
      googleSubject: true,
      accountType: true,
      createdAt: true,
    },
  });

  if (!record) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json({
    id: record.id,
    name: record.name,
    email: record.email,
    mobileNumber: record.mobileNumber || "",
    title: record.title || "Member",
    accountType: record.accountType,
    loginProvider: record.googleSubject ? "GOOGLE" : "EMAIL",
    googleLinked: Boolean(record.googleSubject),
    createdAt: record.createdAt.toISOString(),
  });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const action = String(body.action || "profile");

    if (action === "sign_out_other_devices") {
      const updated = await prisma.user.update({
        where: { id: user.id },
        data: { sessionVersion: { increment: 1 } },
        select: { id: true, email: true, role: true, sessionVersion: true },
      });
      const token = createSessionToken({
        userId: updated.id,
        email: updated.email,
        role: updated.role,
        sessionVersion: updated.sessionVersion,
      });
      await setSessionCookie(token);
      return NextResponse.json({
        success: true,
        message: "Signed out of all other devices. Your current session stays active.",
      });
    }

    if (action === "password") {
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      if (newPassword.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters long." },
          { status: 400 }
        );
      }

      const record = await prisma.user.findUnique({
        where: { id: user.id },
        select: { passwordHash: true, googleSubject: true },
      });
      if (!record) return NextResponse.json({ error: "Account not found." }, { status: 404 });

      const valid = await bcrypt.compare(currentPassword, record.passwordHash);
      if (!valid) {
        return NextResponse.json(
          {
            error: record.googleSubject
              ? "Current password is incorrect. If you signed up with Google, use Forgot Password to set a password first."
              : "Current password is incorrect.",
          },
          { status: 400 }
        );
      }

      const nextHash = await bcrypt.hash(newPassword, 12);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: nextHash },
      });

      return NextResponse.json({ success: true, message: "Password updated successfully." });
    }

    const name = String(body.name || "").trim().slice(0, 120);
    const title = String(body.title || "").trim().slice(0, 80);
    const mobileNumber = String(body.mobileNumber || "").trim().slice(0, 24);

    if (!name) {
      return NextResponse.json({ error: "Display name cannot be empty." }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        title: title || "Member",
        mobileNumber,
      },
      select: { id: true, name: true, email: true, title: true, mobileNumber: true },
    });

    return NextResponse.json({
      success: true,
      user: updated,
      message: "Account profile updated successfully.",
    });
  } catch (err) {
    console.error("Account profile update error:", err);
    return NextResponse.json({ error: "Could not update account profile." }, { status: 500 });
  }
}
