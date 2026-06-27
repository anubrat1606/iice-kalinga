/** How a transaction affects a student's `feesPaid` balance. */
export function feesDelta(type: string, status: string, amount: number): number {
  if (type === "payment" && status === "success") return amount;
  if (type === "refund") return -Math.abs(amount);
  return 0; // scholarship/discount adjust feesTotal (handled separately); pending/failed = no effect
}

export function generateTxnId(): string {
  const year = new Date().getFullYear();
  return `TXN-${year}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}
