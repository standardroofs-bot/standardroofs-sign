import crypto from "node:crypto";

/**
 * Generates a deterministic, non-sequential, human-readable public tracking ID
 * derived from the immutable internal database ID. Zero schema migration needed
 * and guaranteed consistent across existing and newly created accounts.
 */
export function getUserTrackingId(userId: string): string {
  const hash = crypto.createHash("sha256").update(`ses-usr:${userId}`).digest("hex").toUpperCase();
  return `SES-USR-${hash.slice(0, 6)}`;
}

export function getOrgTrackingId(orgId: string): string {
  const hash = crypto.createHash("sha256").update(`ses-org:${orgId}`).digest("hex").toUpperCase();
  return `SES-ORG-${hash.slice(0, 6)}`;
}
