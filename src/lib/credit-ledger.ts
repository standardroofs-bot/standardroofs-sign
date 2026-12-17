export function hasEnoughDocumentCredits(balance: number, requested: number): boolean {
  return Number.isSafeInteger(balance) && balance >= 0 &&
    Number.isSafeInteger(requested) && requested > 0 && balance >= requested;
}

/** Produces one post-deduction balance per reserved document, in ledger order. */
export function creditBalancesAfterSend(balanceAfterReservation: number, count: number): number[] {
  if (!Number.isSafeInteger(balanceAfterReservation) || balanceAfterReservation < 0 ||
      !Number.isSafeInteger(count) || count < 1) throw new RangeError("Invalid document credit reservation");
  return Array.from({ length: count }, (_, index) => balanceAfterReservation + count - index - 1);
}

/** Produces balances as a failed reservation is returned to the organization. */
export function creditBalancesAfterRefund(balanceAfterRefund: number, count: number): number[] {
  if (!Number.isSafeInteger(balanceAfterRefund) || !Number.isSafeInteger(count) ||
      count < 1 || balanceAfterRefund < count) throw new RangeError("Invalid document credit refund");
  return Array.from({ length: count }, (_, index) => balanceAfterRefund - count + index + 1);
}
