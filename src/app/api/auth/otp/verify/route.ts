import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { keyedHash, safeEqualHex } from "@/lib/auth-security";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Invalid or expired sign-in code." }, { status: 400 });
    }

    const challenge = await prisma.passwordResetChallenge.findFirst({
      where: {
        email,
        consumedAt: null,
        expiresAt: { gt: new Date() },
        attempts: { lt: 5 },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!challenge) {
      return NextResponse.json({ error: "Invalid or expired sign-in code." }, { status: 400 });
    }

    const valid = safeEqualHex(challenge.codeHash, keyedHash(`login-otp:${email}:${code}`));
    if (!valid) {
      await prisma.passwordResetChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ error: "Invalid or expired sign-in code." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        title: true,
        sessionVersion: true,
      },
    });
    if (!user) {
      return NextResponse.json({ error: "Invalid or expired sign-in code." }, { status: 400 });
    }

    // Consume challenge atomically so it cannot be replayed.
    const consumed = await prisma.passwordResetChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    if (consumed.count !== 1) {
      return NextResponse.json({ error: "This code has already been used." }, { status: 400 });
    }

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionVersion: user.sessionVersion,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        title: user.title,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to verify sign-in code." }, { status: 500 });
  }
}
