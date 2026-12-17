import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { keyedHash } from "@/lib/auth-security";
import { sendPlatformEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const email = String((await req.json()).email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    const since = new Date(Date.now() - 60 * 60 * 1000);
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (user) {
      const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
      const issued = await prisma.$transaction(async (tx) => {
        const count = await tx.passwordResetChallenge.count({ where: { email, createdAt: { gte: since } } });
        if (count >= 3) return false;
        // Issuing a new code invalidates older codes and any reset authorizations for them.
        await tx.passwordResetChallenge.updateMany({ where: { email, consumedAt: null }, data: { consumedAt: new Date() } });
        await tx.passwordResetChallenge.create({ data: { email, codeHash: keyedHash(`otp:${email}:${code}`), expiresAt: new Date(Date.now() + 10 * 60 * 1000) } });
        return true;
      }, { isolationLevel: "Serializable" });
      if (!issued) return NextResponse.json({ message: "If an account exists, a recovery code will be sent." });
      const result = await sendPlatformEmail({ to: email, subject: "Your Standard eSignature recovery code", html: `<p>Your password recovery code is <strong>${code}</strong>.</p><p>It expires in 10 minutes. If you did not request this, you can ignore this email.</p>` });
      if (!result.sent) console.error("Password recovery delivery unavailable");
    }
    return NextResponse.json({ message: "If an account exists, a recovery code will be sent." });
  } catch {
    return NextResponse.json({ error: "Unable to process recovery request." }, { status: 500 });
  }
}
