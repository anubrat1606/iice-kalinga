import type { Transaction } from "@/data/admin-finance";

export interface FinanceSummary {
  revenue: number;
  collected: number;
  outstanding: number;
  refunds: number;
}

export interface OutstandingRow {
  student: string;
  course: string;
  due: number;
  dueDate: string;
}

export interface FinanceData {
  summary: FinanceSummary;
  transactions: Transaction[];
  outstanding: OutstandingRow[];
}

function normalizeTxn(raw: any): Transaction {
  return {
    id: raw.id ?? raw.paymentId ?? String(raw._id ?? ""),
    student: raw.student ?? raw.studentName ?? "—",
    course: raw.course ?? "",
    amount: raw.amount ?? 0,
    type: raw.type ?? "payment",
    method: raw.method ?? "Razorpay",
    status: raw.status ?? "success",
    date: raw.date ?? (raw.createdAt ? String(raw.createdAt).slice(0, 10) : ""),
  };
}

export async function fetchFinance(): Promise<FinanceData> {
  const res = await fetch("/api/admin/finance", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load finance (${res.status})`);
  const data = await res.json();
  return {
    summary: data.summary,
    transactions: (data.transactions ?? []).map(normalizeTxn),
    outstanding: data.outstanding ?? [],
  };
}
