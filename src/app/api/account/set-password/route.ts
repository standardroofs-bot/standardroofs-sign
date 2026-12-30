import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSessionUser, createSessionToken, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const password = String(body.password || "");
  const confirmPassword = String(body.confirmPassword || password);
  const fullName = body.name ? String(body.name).trim().slice(0, 120) : undefined;

  if (password.length < 12) {
    return NextResponse.json(
      { error: "Password must be at least 12 characters long." },
      { status: 400 }
    );
  }
  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "Passwords do not match." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      ...(fullName ? { name: fullName } : {}),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      sessionVersion: true,
    },
  });

  // Refresh session cookie seamlessly
  const token = createSessionToken({
    userId: updated.id,
    email: updated.email,
    role: updated.role,
    sessionVersion: updated.sessionVersion,
  });
  await setSessionCookie(token);

  return NextResponse.json({
    ok: true,
    message: "Password saved successfully. You can now sign in with Email & Password anytime.",
  });
}
