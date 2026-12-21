import crypto from "node:crypto";

export function keyedHash(value: string) {
  const secret = process.env.APP_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || Buffer.byteLength(secret, "utf8") < 32)) {
    throw new Error("APP_SECRET must contain at least 32 bytes before recovery tokens can be issued.");
  }
  const signingSecret = secret || "standard-esign-dev-only-secret";
  return crypto.createHmac("sha256", signingSecret).update(value).digest("hex");
}

export function safeEqualHex(a: string, b: string) {
  const aa = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return aa.length === bb.length && aa.length > 0 && crypto.timingSafeEqual(aa, bb);
}

export function makeResetAuthorization(challengeId: string, expiresAt: number) {
  const body = `${challengeId}.${expiresAt}`;
  return `${Buffer.from(body).toString("base64url")}.${keyedHash(`reset:${body}`)}`;
}

export function readResetAuthorization(token: string) {
  try {
    const [encoded, signature, extra] = token.split(".");
    if (!encoded || !signature || extra) return null;
    const body = Buffer.from(encoded, "base64url").toString();
    if (!safeEqualHex(signature, keyedHash(`reset:${body}`))) return null;
    const [challengeId, expiresRaw, more] = body.split(".");
    const expiresAt = Number(expiresRaw);
    if (!challengeId || more || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
    return { challengeId, expiresAt };
  } catch { return null; }
}
