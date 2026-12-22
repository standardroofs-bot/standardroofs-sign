import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Meta WhatsApp Business Platform webhook verification (GET challenge)
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

  if (!expectedToken) {
    return NextResponse.json({ error: "WHATSAPP_WEBHOOK_VERIFY_TOKEN is not configured" }, { status: 503 });
  }

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

function verifyMetaSignature(rawBody: string, header: string | null, appSecret: string): boolean {
  if (!header || !header.startsWith("sha256=")) return false;
  const provided = header.slice("sha256=".length);
  if (!/^[a-f0-9]{64}$/i.test(provided)) return false;
  const expected = crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(provided, "hex"), Buffer.from(expected, "hex"));
}

/**
 * Receives WhatsApp delivery & read receipts from Meta Cloud API and logs AuditEvents.
 * Advances SENT -> DELIVERED -> VIEWED without regressing signed/completed/rejected docs.
 */
export async function POST(req: Request) {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) {
    return NextResponse.json({ error: "WHATSAPP_APP_SECRET is not configured" }, { status: 503 });
  }

  const rawBody = await req.text();
  if (!verifyMetaSignature(rawBody, req.headers.get("x-hub-signature-256"), appSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody);
    const entries = Array.isArray(payload?.entry) ? payload.entry : [];
    let processed = 0;

    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];
      for (const change of changes) {
        const phoneNumberId = String(change?.value?.metadata?.phone_number_id || "").trim();
        if (!phoneNumberId) continue;
        const organizations = await prisma.organization.findMany({
          where: { whatsappPhoneNumberId: phoneNumberId },
          select: { id: true },
          take: 2,
        });
        if (organizations.length !== 1) continue;
        const organization = organizations[0];
        const statuses = Array.isArray(change?.value?.statuses) ? change.value.statuses : [];
        for (const st of statuses) {
          const recipientPhone = String(st?.recipient_id || "").replace(/\D/g, "");
          const deliveryState = String(st?.status || "").toLowerCase(); // sent | delivered | read | failed
          if (!recipientPhone || !["sent", "delivered", "read", "failed"].includes(deliveryState)) continue;

          // Bind webhook events to the configured WhatsApp number and an unambiguous signer.
          const suffix = recipientPhone.slice(-10);
          if (suffix.length < 8) continue;
          const matches = await prisma.signer.findMany({
            where: {
              phone: { contains: suffix },
              request: { organizationId: organization.id, status: { in: ["SENT", "DELIVERED", "VIEWED", "PENDING_SIGNATURE", "PARTIALLY_SIGNED"] } },
            },
            take: 2,
            include: { request: { select: { id: true, status: true } } },
          });
          if (matches.length !== 1) continue;
          const signer = matches[0];

          const nextAction =
            deliveryState === "read"
              ? "WHATSAPP_READ"
              : deliveryState === "delivered"
              ? "WHATSAPP_DELIVERED"
              : deliveryState === "failed"
              ? "WHATSAPP_FAILED"
              : "WHATSAPP_SENT";

          await prisma.auditEvent.create({
            data: {
              requestId: signer.requestId,
              signerId: signer.id,
              action: nextAction,
              details: `WhatsApp message status updated to ${deliveryState.toUpperCase()} for ${signer.name}.`,
              seenByAdmin: false,
            },
          });

          if (deliveryState === "delivered" && signer.request.status === "SENT") {
            await prisma.signatureRequest.update({
              where: { id: signer.requestId },
              data: { status: "DELIVERED" },
            });
          } else if (deliveryState === "read" && ["SENT", "DELIVERED"].includes(signer.request.status)) {
            await prisma.signatureRequest.update({
              where: { id: signer.requestId },
              data: { status: "VIEWED" },
            });
          }

          processed++;
        }
      }
    }

    return NextResponse.json({ ok: true, processed });
  } catch (err) {
    console.error("WhatsApp webhook error:", err);
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
