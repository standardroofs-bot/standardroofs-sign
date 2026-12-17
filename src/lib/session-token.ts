import crypto from "node:crypto";

const DEVELOPMENT_SECRET = "standardroofs-sign-dev-secret-change-me";

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  sessionVersion: number;
  exp: number;
}

function getSessionSecret(): string | null {
  const configuredSecret = process.env.APP_SECRET;
  if (configuredSecret) {
    if (process.env.NODE_ENV === "production" && Buffer.byteLength(configuredSecret, "utf8") < 32) return null;
    return configuredSecret;
  }
  return process.env.NODE_ENV === "production" ? null : DEVELOPMENT_SECRET;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function base64UrlDecode(input: string): string {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  return Buffer.from(input.replace(/-/g, "+").replace(/_/g, "/") + pad, "base64").toString("utf8");
}

export function createSessionToken(payload: Omit<SessionPayload, "exp" | "sessionVersion"> & { sessionVersion?: number }): string {
  const secret = getSessionSecret();
  if (!secret) throw new Error("APP_SECRET must be configured with at least 32 characters before production sessions can be created.");
  const fullPayload: SessionPayload = { ...payload, sessionVersion: payload.sessionVersion ?? 0, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 };
  const data = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = base64UrlEncode(crypto.createHmac("sha256", secret).update(data).digest());
  return `${data}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const secret = getSessionSecret();
    if (!secret) return null;
    const [data, signature, extra] = token.split(".");
    if (!data || !signature || extra !== undefined) return null;
    const expected = base64UrlEncode(crypto.createHmac("sha256", secret).update(data).digest());
    const actualBytes = Buffer.from(signature);
    const expectedBytes = Buffer.from(expected);
    if (actualBytes.length !== expectedBytes.length || !crypto.timingSafeEqual(actualBytes, expectedBytes)) return null;
    const parsed = JSON.parse(base64UrlDecode(data)) as SessionPayload;
    if (!parsed.userId || !parsed.email || !parsed.role || !Number.isFinite(parsed.exp) || parsed.exp <= Date.now()) return null;
    if (parsed.sessionVersion === undefined) parsed.sessionVersion = 0;
    return parsed;
  } catch {
    return null;
  }
}
