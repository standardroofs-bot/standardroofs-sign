import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { keyedHash, makeResetAuthorization, safeEqualHex } from "@/lib/auth-security";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();
    if (!/^\d{6}$/.test(code)) return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
    const challenge = await prisma.passwordResetChallenge.findFirst({ where: { email, consumedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: 5 } }, orderBy: { createdAt: "desc" } });
    if (!challenge) return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
    const valid = safeEqualHex(challenge.codeHash, keyedHash(`otp:${email}:${code}`));
    if (!valid) {
      await prisma.passwordResetChallenge.update({ where: { id: challenge.id }, data: { attempts: { increment: 1 } } });
      return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
    }
    return NextResponse.json({ resetAuthorization: makeResetAuthorization(challenge.id, Date.now() + 5 * 60 * 1000) });
  } catch { return NextResponse.json({ error: "Unable to verify recovery code." }, { status: 500 }); }
}
