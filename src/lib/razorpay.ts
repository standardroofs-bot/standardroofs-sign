import crypto from "node:crypto";

export function isRazorpayConfigured(): boolean {
  const keyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();
  return Boolean(keyId && keySecret);
}

export function getRazorpayPublicKeyId(): string | null {
  const keyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
  return keyId || null;
}

export function verifyRazorpayOrderSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret?: string;
}): boolean {
  const secret = String(params.secret ?? process.env.RAZORPAY_KEY_SECRET ?? "").trim();
  if (!secret || !params.orderId || !params.paymentId || !params.signature) return false;
  if (!/^[a-f0-9]{64}$/i.test(params.signature)) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.orderId}|${params.paymentId}`, "utf8")
    .digest("hex");

  const a = Buffer.from(params.signature, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string | null | undefined,
  secret?: string
): boolean {
  const webhookSecret = String(secret ?? process.env.RAZORPAY_WEBHOOK_SECRET ?? "").trim();
  if (!webhookSecret || !signature || !/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  const a = Buffer.from(signature, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function createRazorpayOrder(params: {
  amountPaise: number;
  currency?: string;
  receipt: string;
  notes: Record<string, string>;
}): Promise<{ id: string; amount: number; currency: string; status: string }> {
  const keyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!keyId || !keySecret) {
    throw new Error("RAZORPAY_NOT_CONFIGURED");
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: params.currency || "INR",
      receipt: params.receipt.slice(0, 40),
      notes: params.notes,
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Razorpay order creation failed (${res.status}): ${errText.slice(0, 180)}`);
  }

  return res.json();
}
