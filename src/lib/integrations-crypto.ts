import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";

export const WEBHOOK_EVENTS = [
  "document.sent",
  "document.viewed",
  "document.signed",
  "document.completed",
  "document.declined",
  "document.recalled",
] as const;

export type WebhookEventType = (typeof WEBHOOK_EVENTS)[number];

export function hashApiKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey, "utf8").digest("hex");
}

export function generateApiKey() {
  const token = crypto.randomBytes(24).toString("base64url");
  const rawKey = `se_live_${token}`;
  const keyPrefix = `${rawKey.slice(0, 14)}…`;
  const keyHash = hashApiKey(rawKey);
  return { rawKey, keyPrefix, keyHash };
}

export function generateWebhookSecret(): string {
  return `whsec_${crypto.randomBytes(24).toString("hex")}`;
}

export function signWebhookPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function isValidWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!host) return false;
    // Block SSRF targets: loopback, link-local, RFC1918 private networks, internal domains
    if (
      host === "localhost" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      host.startsWith("0.") ||
      host.startsWith("fc00:") ||
      host.startsWith("fd") ||
      host.startsWith("fe80:") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function authenticateApiKey(req: Request): Promise<{
  apiKeyId: string;
  organizationId: string;
  scopes: string[];
} | null> {
  const auth = req.headers.get("authorization") || req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const rawKey = auth.slice("Bearer ".length).trim();
  if (!rawKey || !rawKey.startsWith("se_live_")) return null;

  const keyHash = hashApiKey(rawKey);
  const record = await prisma.apiKey.findFirst({
    where: { keyHash, revokedAt: null },
    select: { id: true, organizationId: true, scopes: true },
  });
  if (!record) return null;

  // Best-effort lastUsedAt timestamp update
  prisma.apiKey
    .update({ where: { id: record.id }, data: { lastUsedAt: new Date() } })
    .catch(() => {});

  return {
    apiKeyId: record.id,
    organizationId: record.organizationId,
    scopes: record.scopes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

export async function dispatchOrgWebhook(
  organizationId: string,
  event: WebhookEventType | "webhook.test",
  data: Record<string, unknown>
) {
  try {
    const endpoints = await prisma.webhookEndpoint.findMany({
      where: { organizationId, isActive: true },
    });
    if (endpoints.length === 0) return;

    const deliveredAt = new Date().toISOString();
    const payloadObj = {
      event,
      organizationId,
      timestamp: deliveredAt,
      data,
    };
    const payload = JSON.stringify(payloadObj);

    await Promise.allSettled(
      endpoints.map(async (ep) => {
        if (event !== "webhook.test") {
          let subscribed: string[] = [];
          try {
            subscribed = JSON.parse(ep.eventsJson || "[]");
          } catch {
            subscribed = [];
          }
          if (Array.isArray(subscribed) && subscribed.length > 0 && !subscribed.includes(event)) {
            return;
          }
        }
        const signature = signWebhookPayload(payload, ep.secret);
        let status = 0;
        try {
          const res = await fetch(ep.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-standard-event": event,
              "x-standard-signature": `sha256=${signature}`,
              "X-StandardSign-Signature": `sha256=${signature}`,
            },
            body: payload,
            signal: AbortSignal.timeout(8000),
          });
          status = res.status;
        } catch {
          status = 0;
        }
        await prisma.webhookEndpoint.update({
          where: { id: ep.id },
          data: { lastStatus: status || null, lastDeliveryAt: new Date() },
        });
      })
    );
  } catch (err) {
    console.error("Webhook dispatch error:", err);
  }
}
