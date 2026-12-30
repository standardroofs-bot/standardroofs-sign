import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp, logSecurityEvent } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const rl = checkRateLimit(`login:${ip}:${email}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      logSecurityEvent("LOGIN_RATE_LIMITED", { ip, email });
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      logSecurityEvent("LOGIN_FAILED_UNKNOWN_USER", { ip, email });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      logSecurityEvent("LOGIN_FAILED_BAD_PASSWORD", { ip, userId: user.id, email });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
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
  } catch (err) {
    console.error("Login error:", err instanceof Error ? err.message : "Unknown error");
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
