export const REQUEST_STATUSES = [
  "DRAFT", "SENT", "DELIVERED", "VIEWED", "PENDING_SIGNATURE",
  "PARTIALLY_SIGNED", "COMPLETED", "REJECTED", "EXPIRED",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const ACTIVE_SIGNING_STATUSES: readonly RequestStatus[] = [
  "SENT", "DELIVERED", "VIEWED", "PENDING_SIGNATURE", "PARTIALLY_SIGNED",
];
export const CLAIMABLE_SIGNER_STATUSES = ["PENDING", "VIEWED"] as const;

export function canSignerSubmit(status: string, requestStatus: string): boolean {
  return CLAIMABLE_SIGNER_STATUSES.includes(status as (typeof CLAIMABLE_SIGNER_STATUSES)[number]) &&
    ACTIVE_SIGNING_STATUSES.includes(requestStatus as RequestStatus);
}

export function needsSigningPdfRecovery(
  signedSignerCount: number,
  finalizedSignerCount: number,
  requestStatus: string
): boolean {
  return requestStatus !== "COMPLETED" &&
    Number.isSafeInteger(signedSignerCount) && signedSignerCount > 0 &&
    Number.isSafeInteger(finalizedSignerCount) && finalizedSignerCount >= 0 &&
    signedSignerCount > finalizedSignerCount;
}

export function canAccessSignerDocument(signerStatus: string, requestStatus: string, expiresAt: Date | null, now = Date.now()): boolean {
  if (requestStatus === "COMPLETED" && signerStatus === "SIGNED") return true;
  if (expiresAt && expiresAt.getTime() <= now) return false;
  return canSignerSubmit(signerStatus, requestStatus) || (signerStatus === "SIGNED" && requestStatus === "PARTIALLY_SIGNED");
}

export function canTransitionRequestStatus(current: string, next: string): boolean {
  const transitions: Record<RequestStatus, readonly RequestStatus[]> = {
    DRAFT: ["SENT", "EXPIRED"],
    SENT: ["DELIVERED", "VIEWED", "PENDING_SIGNATURE", "PARTIALLY_SIGNED", "COMPLETED", "REJECTED", "EXPIRED"],
    DELIVERED: ["VIEWED", "PENDING_SIGNATURE", "PARTIALLY_SIGNED", "COMPLETED", "REJECTED", "EXPIRED"],
    VIEWED: ["PENDING_SIGNATURE", "PARTIALLY_SIGNED", "COMPLETED", "REJECTED", "EXPIRED"],
    PENDING_SIGNATURE: ["VIEWED", "PARTIALLY_SIGNED", "COMPLETED", "REJECTED", "EXPIRED"],
    PARTIALLY_SIGNED: ["COMPLETED", "REJECTED", "EXPIRED"],
    COMPLETED: [],
    REJECTED: [],
    EXPIRED: [],
  };
  if (!REQUEST_STATUSES.includes(current as RequestStatus) || !REQUEST_STATUSES.includes(next as RequestStatus)) return false;
  return transitions[current as RequestStatus].includes(next as RequestStatus);
}
