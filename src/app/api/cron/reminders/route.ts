import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dispatchInvite } from "@/lib/dispatch";

function hasValidCronBearer(request: Request, secret: string): boolean {
  const provided = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  const expectedBytes = Buffer.from(secret);
  const providedBytes = Buffer.from(provided);
  return providedBytes.length === expectedBytes.length && timingSafeEqual(providedBytes, expectedBytes);
}

export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json({ error: "Cron authorization is not configured." }, { status: 503 });
  }
  if (!hasValidCronBearer(request, cronSecret)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const reminderStatuses = ["PENDING_SIGNATURE", "SENT", "DELIVERED", "VIEWED", "PARTIALLY_SIGNED", "PENDING", "PARTIAL"];

    const expiredRequests = await prisma.signatureRequest.findMany({
      where: {
        status: { in: reminderStatuses },
        expiresAt: { lt: now },
      },
      select: { id: true },
    });

    for (const expired of expiredRequests) {
      await prisma.signatureRequest.update({ where: { id: expired.id }, data: { status: "EXPIRED" } });
      await prisma.auditEvent.create({
        data: {
          requestId: expired.id,
          action: "EXPIRED",
          details: "Document automatically expired after its signing deadline.",
          seenByAdmin: false,
        },
      });
    }

    const requestsNeedingReminder = await prisma.signatureRequest.findMany({
      where: {
        status: { in: reminderStatuses },
        createdAt: { lt: oneDayAgo },
        AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }],
        OR: [{ lastReminderAt: null }, { lastReminderAt: { lt: oneDayAgo } }],
      },
      include: {
        organization: true,
        signers: {
          where: { status: { in: ["PENDING", "VIEWED"] } },
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    let remindersSentCount = 0;
    for (const requestItem of requestsNeedingReminder) {
      const rawBase = requestItem.organization?.publicBaseUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3030";
      const baseUrl = rawBase.replace(/\/+$/, "");

      for (const signer of requestItem.signers) {
        const channels = [
          ...(signer.phone ? ["WHATSAPP"] : []),
          ...(signer.email ? ["EMAIL"] : []),
        ];
        if (channels.length === 0) continue;

        const result = await dispatchInvite({
          signerId: signer.id,
          requestId: requestItem.id,
          name: signer.name,
          email: signer.email,
          phone: signer.phone,
          channels,
          documentTitle: requestItem.title,
          projectName: requestItem.projectName,
          message: "Reminder: Your signature is still needed to complete this document.",
          signUrl: `${baseUrl}/s/${signer.token}`,
          organization: requestItem.organization,
          isReminder: true,
        });

        const deliveredVia = [
          result.whatsapp.autoSent ? "WhatsApp" : null,
          result.email.sent ? "Email" : null,
        ].filter(Boolean);
        const failedReasons = [result.whatsapp.reason, result.email.reason].filter(Boolean);
        await prisma.auditEvent.create({
          data: {
            requestId: requestItem.id,
            signerId: signer.id,
            action: "REMINDER",
            details: deliveredVia.length
              ? `Automated 24-hour reminder delivered to ${signer.name} via ${deliveredVia.join(" and ")}.`
              : `Automated 24-hour reminder could not be delivered to ${signer.name}${failedReasons.length ? `: ${failedReasons.join("; ")}` : "."}`,
            seenByAdmin: false,
          },
        });
        if (deliveredVia.length > 0) remindersSentCount++;
      }

      // Apply the 24-hour cooldown after an attempt, including provider failures.
      await prisma.signatureRequest.update({ where: { id: requestItem.id }, data: { lastReminderAt: now } });
    }

    return NextResponse.json({ success: true, timestamp: now.toISOString(), expiredCount: expiredRequests.length, remindersSentCount });
  } catch (err) {
    console.error("Cron reminders error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return POST(request);
}
