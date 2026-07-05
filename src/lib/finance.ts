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

interface InstallmentLike {
  id: string;
  label: string;
  amount: number;
  dueDate: string;
  status: string;
  paidDate?: string;
  paymentId?: string;
}

/**
 * Re-distribute an installment plan so the still-pending installments sum to the
 * current `outstanding` balance. Paid installments are never touched. Used after
 * a discount/scholarship (or any change to what the student owes) so the schedule
 * always reconciles with the fee total. If nothing is left to pay, pending
 * installments are dropped (paid history is kept).
 */
export function resplitPendingInstallments<T extends InstallmentLike>(installments: T[], outstanding: number): T[] {
  const pendingCount = installments.filter((i) => i.status !== "paid").length;
  if (!pendingCount) return installments;
  if (outstanding <= 0) return installments.filter((i) => i.status === "paid");

  const base = Math.floor(outstanding / pendingCount);
  let seen = 0;
  return installments.map((i) => {
    if (i.status === "paid") return i;
    seen += 1;
    const amount = seen === pendingCount ? outstanding - base * (pendingCount - 1) : base;
    return { ...i, amount };
  });
}
