/** How a transaction affects a student's `feesPaid` balance. */
export function feesDelta(type: string, status: string, amount: number): number {
  if (type === "payment" && status === "success") return amount;
  if (type === "refund") return -Math.abs(amount);
  return 0; // scholarship/discount adjust feesTotal (see feesTotalDelta); pending/failed = no effect
}

/** How a transaction affects a student's `feesTotal` (what they owe). Discounts/scholarships reduce it. */
export function feesTotalDelta(type: string, amount: number): number {
  if (type === "discount" || type === "scholarship") return -Math.abs(amount);
  return 0;
}

export function generateTxnId(): string {
  const year = new Date().getFullYear();
  return `TXN-${year}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}
