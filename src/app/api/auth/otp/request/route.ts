import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { keyedHash } from "@/lib/auth-security";
import { sendPlatformEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp, logSecurityEvent } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`otp:${ip}`, 8, 15 * 60 * 1000);
    if (!rl.allowed) {
      logSecurityEvent("OTP_RATE_LIMITED", { ip });
      return NextResponse.json(
        { error: "Too many OTP requests. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const email = String((await req.json()).email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const since = new Date(Date.now() - 60 * 60 * 1000);
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true } });

    if (user) {
      const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
      const issued = await prisma.$transaction(async (tx) => {
        const count = await tx.passwordResetChallenge.count({
          where: { email, createdAt: { gte: since } },
        });
        if (count >= 5) return false;
        await tx.passwordResetChallenge.updateMany({
          where: { email, consumedAt: null },
          data: { consumedAt: new Date() },
        });
        await tx.passwordResetChallenge.create({
          data: {
            email,
            codeHash: keyedHash(`login-otp:${email}:${code}`),
            expiresAt: new Date(Date.now() + 10 * 60 * 1000),
          },
        });
        return true;
      });

      if (issued) {
        const result = await sendPlatformEmail({
          to: email,
          subject: `Your Standard eSignature sign-in code: ${code}`,
          text: `Your Standard eSignature one-time sign-in code is ${code}. It expires in 10 minutes. If you did not request this code, ignore this email.`,
          html: `<div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <h2 style="margin:0 0 12px;color:#0f172a;font-size:20px;">Sign in to Standard eSignature</h2>
            <p style="margin:0 0 16px;color:#475569;font-size:14px;">Use this one-time 6-digit code to sign in to your workspace:</p>
            <div style="font-size:32px;font-weight:700;letter-spacing:8px;color:#2563EB;background:#F3F7FF;padding:16px 20px;border-radius:10px;text-align:center;">${code}</div>
            <p style="margin:16px 0 0;color:#64748b;font-size:12px;">This code expires in 10 minutes and can only be used once. If you did not request this, you can safely ignore this email.</p>
          </div>`,
        });

        if (!result.sent) {
          console.error("LOGIN_OTP_EMAIL_FAILED:", result.reason || "Unknown SMTP error");
          return NextResponse.json(
            {
              error:
                "Could not deliver the OTP email right now. Please sign in with your password or Google, or check SMTP configuration.",
            },
            { status: 503 }
          );
        }
      }
    }

    return NextResponse.json({
      message:
        "If an account exists for that email, a 6-digit sign-in code has been sent. Please check your inbox and spam folder.",
    });
  } catch (err) {
    console.error("LOGIN_OTP_ERROR:", err instanceof Error ? err.message : "Unknown error");
    return NextResponse.json({ error: "Unable to send sign-in code right now." }, { status: 500 });
  }
}
