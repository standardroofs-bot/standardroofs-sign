import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_PREFIX = "sr_signer_access_";
export const SIGNER_ACCESS_SECONDS = 30 * 60;

function secret(): string | null {
  const configured = process.env.APP_SECRET;
  if (process.env.NODE_ENV === "production") return configured && Buffer.byteLength(configured) >= 32 ? configured : null;
  return configured || "standardroofs-sign-dev-secret-change-me";
}

export function signerAccessCookieName(signerId: string): string {
  return COOKIE_PREFIX + signerId;
}

function signature(signerId: string, token: string, expires: string, key: string): string {
  return createHmac("sha256", key).update(JSON.stringify(["signer-access-v1", signerId, token, expires])).digest("base64url");
}

export function createSignerAccess(signerId: string, token: string, now = Date.now()): string {
  const key = secret();
  if (!key) throw new Error("APP_SECRET is required for signer access.");
  const expires = String(now + SIGNER_ACCESS_SECONDS * 1000);
  return expires + "." + signature(signerId, token, expires, key);
}

export function hasSignerAccess(cookieHeader: string | null, signerId: string, token: string, now = Date.now()): boolean {
  const key = secret();
  if (!key || !cookieHeader) return false;
  const name = signerAccessCookieName(signerId) + "=";
  const value = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(name))?.slice(name.length);
  if (!value) return false;
  const [expires, actual, extra] = value.split(".");
  if (!expires || !actual || extra !== undefined || !/^\d+$/.test(expires) || Number(expires) <= now) return false;
  const expected = Buffer.from(signature(signerId, token, expires, key));
  const supplied = Buffer.from(actual);
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

