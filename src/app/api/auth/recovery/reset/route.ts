import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { readResetAuthorization } from "@/lib/auth-security";
import { clearSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const authorization = readResetAuthorization(String(body.resetAuthorization || ""));
    const password = String(body.password || "");
    if (!authorization || password.length < 10) return NextResponse.json({ error: "Invalid reset authorization or password shorter than 10 characters." }, { status: 400 });
    const challenge = await prisma.passwordResetChallenge.findUnique({ where: { id: authorization.challengeId } });
    if (!challenge || challenge.consumedAt || challenge.expiresAt <= new Date() || challenge.attempts >= 5) return NextResponse.json({ error: "Invalid or expired reset authorization." }, { status: 400 });
    const hash = await bcrypt.hash(password, 12);
    const consumed = await prisma.$transaction(async (tx) => {
      const result = await tx.passwordResetChallenge.updateMany({ where: { id: challenge.id, consumedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: 5 } }, data: { consumedAt: new Date() } });
      if (result.count !== 1) return false;
      const user = await tx.user.updateMany({ where: { email: challenge.email }, data: { passwordHash: hash, sessionVersion: { increment: 1 } } });
      return user.count === 1;
    });
    if (!consumed) return NextResponse.json({ error: "Invalid or expired reset authorization." }, { status: 400 });
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Unable to reset password." }, { status: 500 }); }
}
