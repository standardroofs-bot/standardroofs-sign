import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrgTrackingId } from "@/lib/tracking-id";
import { sanitizeDbError } from "@/lib/db-error";

/**
 * D23 / REQ-ADD-18: Customer in-app support tickets (reuses ContactInquiry — zero migration needed).
 * Strictly scoped to the authenticated user's email.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const rows = await prisma.contactInquiry.findMany({
      where: { email: user.email },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: {
        id: true,
        topic: true,
        message: true,
        status: true,
        createdAt: true,
      },
    });
    const tickets = rows.map((r) => ({
      id: r.id,
      subject: r.topic,
      message: r.message,
      status: r.status,
      createdAt: r.createdAt,
    }));
    return NextResponse.json({ tickets });
  } catch (err) {
    const safe = sanitizeDbError(err, { route: "GET /api/support/tickets", orgId: user.activeOrg?.id });
    return NextResponse.json({ error: safe.message, code: safe.code }, { status: safe.status });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const subject = String(body.subject || "").trim().slice(0, 140);
    const message = String(body.message || "").trim().slice(0, 2000);
    const category = String(body.category || "General Support").trim().slice(0, 60);

    if (!subject || !message) {
      return NextResponse.json(
        { error: "Please enter both a subject and message for your support ticket." },
        { status: 400 }
      );
    }

    const trackingId = getOrgTrackingId(user.activeOrg.id);
    const created = await prisma.contactInquiry.create({
      data: {
        name: user.name,
        email: user.email,
        company: `${user.activeOrg.name} (${trackingId})`,
        topic: `[${category}] ${subject}`,
        message,
        status: "NEW",
      },
      select: {
        id: true,
        topic: true,
        message: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        ticket: {
          id: created.id,
          subject: created.topic,
          message: created.message,
          status: created.status,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const safe = sanitizeDbError(err, { route: "POST /api/support/tickets", orgId: user.activeOrg?.id });
    return NextResponse.json({ error: safe.message, code: safe.code }, { status: safe.status });
  }
}
