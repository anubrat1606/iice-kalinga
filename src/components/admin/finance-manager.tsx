"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Banknote,
  Clock,
  Download,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartCard } from "@/components/admin/chart-card";
import { RevenueChart } from "@/components/admin/charts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { txnStatusMeta, txnTypeMeta, type Transaction, type TxnType } from "@/data/admin-finance";
import { fetchFinance, recordTransaction, editTransaction, deleteTransaction, type FinanceData } from "@/lib/api/finance";
import { fetchStudents } from "@/lib/api/students";
import { downloadReceiptPDF } from "@/lib/receipt";
import { toCSV, downloadCSV } from "@/lib/export";
import type { StudentRecord } from "@/data/admin-students";
import { formatINR, initials, cn } from "@/lib/utils";

const RECEIPT_PARTICULARS: Record<string, string> = {
  payment: "Course fee payment",
  refund: "Fee refund",
  discount: "Fee discount",
  scholarship: "Scholarship credit",
};

const METHODS = ["Cash", "Cheque", "Bank Transfer", "UPI", "Card", "Razorpay"];
const TYPES: { value: TxnType; label: string }[] = [
  { value: "payment", label: "Payment" },
  { value: "refund", label: "Refund" },
  { value: "scholarship", label: "Scholarship" },
  { value: "discount", label: "Discount" },
];
const STATUSES = ["success", "pending", "refunded", "failed"];
const selectCls =
  "h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";
const today = () => new Date().toISOString().slice(0, 10);

export function FinanceManager() {
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<TxnType | "all">("all");
  const [fin, setFin] = React.useState<FinanceData>({
    summary: { revenue: 0, collected: 0, outstanding: 0, refunds: 0 },
    transactions: [],
    outstanding: [],
  });
  const [students, setStudents] = React.useState<StudentRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Transaction | null>(null);

  const reload = React.useCallback(async () => {
    try {
      const d = await fetchFinance();
      setFin(d);
    } catch {
      /* keep last */
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    Promise.all([fetchFinance().catch(() => null), fetchStudents().catch(() => [])]).then(([d, s]) => {
      if (!active) return;
      if (d) setFin(d);
      setStudents(s as StudentRecord[]);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = fin.transactions.filter((t) => {
    const q = query.trim().toLowerCase();
    const mType = filter === "all" || t.type === filter;
    const mQuery = !q || t.student.toLowerCase().includes(q) || t.course.toLowerCase().includes(q) || t.id.toLowerCase().includes(q);
    return mType && mQuery;
  });

  const collectedPct = fin.summary.revenue ? Math.round((fin.summary.collected / fin.summary.revenue) * 100) : 0;

  // Real last-12-months collections trend, derived from successful payment transactions —
  // the RevenueChart otherwise silently falls back to its static demo series.
  const revenueSeries = React.useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
      return { key: `${d.getFullYear()}-${d.getMonth()}`, month: d.toLocaleDateString("en-IN", { month: "short" }) };
    });
    const totals = new Map(months.map((m) => [m.key, 0]));
    for (const t of fin.transactions) {
      if (t.type !== "payment" || t.status !== "success" || !t.date) continue;
      const d = new Date(t.date);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (totals.has(key)) totals.set(key, (totals.get(key) ?? 0) + t.amount);
    }
    return months.map((m) => ({ month: m.month, revenue: totals.get(m.key) ?? 0 }));
  }, [fin.transactions]);
  const summary = [
    { label: "Total billed", value: formatINR(fin.summary.revenue, { compact: true }) },
    { label: "Collected", value: formatINR(fin.summary.collected, { compact: true }), accent: "text-success" },
    { label: "Outstanding", value: formatINR(fin.summary.outstanding, { compact: true }), accent: "text-warning" },
    { label: "Refunds", value: formatINR(fin.summary.refunds, { compact: true }), accent: "text-destructive" },
  ];

  const filters: Array<{ key: TxnType | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "payment", label: "Payments" },
    { key: "scholarship", label: "Scholarships" },
    { key: "discount", label: "Discounts" },
    { key: "refund", label: "Refunds" },
  ];

  const onDelete = async (t: Transaction) => {
    setFin((f) => ({ ...f, transactions: f.transactions.filter((x) => x.id !== t.id) }));
    await deleteTransaction(t.id);
    reload();
  };

  const onReceipt = (t: Transaction) =>
    downloadReceiptPDF({
      receiptNo: t.id,
      studentName: t.student,
      course: t.course,
      particulars: RECEIPT_PARTICULARS[t.type] ?? "Payment",
      amount: t.amount,
      date: t.date,
      method: t.method,
      status: t.status,
    });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map((s) => (
          <div key={s.label} className="card-surface p-5">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className={cn("mt-1.5 font-display text-2xl font-bold tracking-tight tabular-nums", s.accent)}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Revenue & collections"
          description="Monthly collections trend"
          className="lg:col-span-2"
          action={<span className="text-sm font-semibold text-success">{collectedPct}% collected</span>}
        >
          <RevenueChart data={revenueSeries} />
        </ChartCard>

        <div className="card-surface p-5">
          <div className="flex items-center gap-2">
            <TriangleAlert className="size-4 text-warning" />
            <h3 className="font-display text-base font-semibold tracking-tight">Outstanding</h3>
          </div>
          <ul className="mt-4 space-y-3">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <li key={`sk-${i}`} className="rounded-xl border border-border bg-background/50 p-3.5">
                    <div className="flex items-center justify-between"><Skeleton className="h-3.5 w-28" /><Skeleton className="h-3.5 w-16" /></div>
                    <Skeleton className="mt-2 h-2.5 w-20" />
                  </li>
                ))
              : fin.outstanding.length === 0 ? (
                <li className="py-6 text-center text-sm text-muted-foreground">No outstanding dues 🎉</li>
              ) : fin.outstanding.map((o) => (
                <li key={o.student} className="rounded-xl border border-border bg-background/50 p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-sm font-medium">{o.student}</p>
                    <p className="shrink-0 font-semibold tabular-nums text-warning">{formatINR(o.due)}</p>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="size-3.5" /> {o.dueDate}</p>
                </li>
              ))}
          </ul>
        </div>
      </div>

      {/* Transactions */}
      <div>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search transactions…" className="pl-10" aria-label="Search transactions" />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {filters.map((f) => {
                const active = filter === f.key;
                return (
                  <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={cn("relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer", active ? "text-white" : "text-muted-foreground hover:text-foreground")}>
                    {active && <motion.span layoutId="finance-filter" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    {f.label}
                  </button>
                );
              })}
            </div>
            <Button
              variant="outline"
              className="shrink-0"
              onClick={() =>
                downloadCSV(
                  "iice-finance-report",
                  toCSV(filtered, [
                    { key: "id", label: "Transaction ID" },
                    { key: "student", label: "Student" },
                    { key: "course", label: "Course" },
                    { key: "amount", label: "Amount" },
                    { key: "type", label: "Type" },
                    { key: "method", label: "Method" },
                    { key: "status", label: "Status" },
                    { key: "date", label: "Date" },
                  ]),
                )
              }
            >
              <Download className="size-4" /> Export report
            </Button>
            <Button variant="gradient" className="shrink-0" onClick={() => { setEditing(null); setDialogOpen(true); }}>
              <Plus className="size-4" /> Record payment
            </Button>
          </div>
        </div>

        <div className="card-surface mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">Course</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">Method</th>
                  <th className="hidden px-5 py-3 font-medium sm:table-cell">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Amount</th>
                  <th className="w-10 px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <tr key={`sk-${i}`}>
                        <td className="px-5 py-3"><div className="flex items-center gap-3"><Skeleton className="size-9 rounded-full" /><div className="space-y-1.5"><Skeleton className="h-3.5 w-28" /><Skeleton className="h-2.5 w-32" /></div></div></td>
                        <td className="hidden px-5 py-3 lg:table-cell"><Skeleton className="h-3 w-32" /></td>
                        <td className="px-5 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                        <td className="hidden px-5 py-3 md:table-cell"><Skeleton className="h-3 w-16" /></td>
                        <td className="hidden px-5 py-3 sm:table-cell"><Skeleton className="h-5 w-16 rounded-full" /></td>
                        <td className="px-5 py-3 text-right"><Skeleton className="ml-auto h-3 w-16" /></td>
                        <td className="px-5 py-3" />
                      </tr>
                    ))
                  : filtered.map((t) => {
                      const tMeta = txnTypeMeta[t.type];
                      const sMeta = txnStatusMeta[t.status];
                      const negative = t.type === "refund";
                      return (
                        <tr key={t.id} className="transition-colors hover:bg-accent/40">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">{initials(t.student)}</span>
                              <div className="min-w-0">
                                <p className="truncate font-medium">{t.student}</p>
                                <p className="truncate font-mono text-xs text-muted-foreground">{t.id} · {t.date}</p>
                              </div>
                            </div>
                          </td>
                          <td className="hidden px-5 py-3 text-muted-foreground lg:table-cell">{t.course}</td>
                          <td className="px-5 py-3"><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", tMeta.badge)}>{tMeta.label}</span></td>
                          <td className="hidden px-5 py-3 text-muted-foreground md:table-cell">{t.method}</td>
                          <td className="hidden px-5 py-3 sm:table-cell">
                            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", sMeta.badge)}><span className={cn("size-1.5 rounded-full", sMeta.dot)} />{sMeta.label}</span>
                          </td>
                          <td className={cn("px-5 py-3 text-right font-semibold tabular-nums", negative && "text-destructive")}>{negative ? "−" : ""}{formatINR(t.amount)}</td>
                          <td className="px-5 py-3">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button aria-label={`Actions for ${t.id}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent cursor-pointer">
                                  <MoreHorizontal className="size-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onReceipt(t)}><Download /> Receipt</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => { setEditing(t); setDialogOpen(true); }}><Pencil /> Edit</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem destructive onClick={() => onDelete(t)}><Trash2 /> Delete</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>
          {!loading && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Banknote className="size-9 text-muted-foreground/40" />
              <p className="mt-3 font-medium">No transactions found</p>
              <p className="mt-1 text-sm text-muted-foreground">Record a payment or adjust your filters.</p>
            </div>
          )}
        </div>
      </div>

      <TxnDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        students={students}
        editing={editing}
        onDone={() => { setDialogOpen(false); reload(); }}
      />
    </div>
  );
}

function TxnDialog({
  open,
  onOpenChange,
  students,
  editing,
  onDone,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  students: StudentRecord[];
  editing: Transaction | null;
  onDone: () => void;
}) {
  const isEdit = !!editing;
  const [form, setForm] = React.useState({
    studentId: "",
    amount: "",
    type: "payment",
    method: "Cash",
    status: "success",
    date: today(),
    note: "",
  });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setError("");
    if (editing) {
      setForm({ studentId: "", amount: String(editing.amount), type: editing.type, method: editing.method, status: editing.status, date: editing.date || today(), note: "" });
    } else {
      setForm({ studentId: students[0]?.id ?? "", amount: "", type: "payment", method: "Cash", status: "success", date: today(), note: "" });
    }
  }, [open, editing, students]);

  const field = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) return setError("Enter a valid amount.");
    if (!isEdit && !form.studentId) return setError("Select a student.");
    setBusy(true);
    setError("");
    const payload = { amount, type: form.type, method: form.method, status: form.status, date: form.date, note: form.note };
    const res = isEdit
      ? await editTransaction(editing!.id, payload)
      : await recordTransaction({ studentId: form.studentId, ...payload });
    setBusy(false);
    if (res.ok) onDone();
    else setError(res.message || "Couldn't save the transaction.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit transaction" : "Record payment"}</DialogTitle>
          <DialogDescription>
            {isEdit ? `Update ${editing?.student}'s transaction. Balances re-adjust automatically.` : "Log an offline or manual payment. The student's balance updates automatically."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {isEdit ? (
            <div className="rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-sm">
              <span className="text-muted-foreground">Student · </span><span className="font-medium">{editing?.student}</span>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="tx-student">Student</Label>
              <select id="tx-student" value={form.studentId} onChange={(e) => field("studentId", e.target.value)} className={selectCls}>
                {students.length === 0 && <option value="">No students</option>}
                {students.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="tx-amount">Amount (₹)</Label>
              <Input id="tx-amount" type="number" min="1" value={form.amount} onChange={(e) => field("amount", e.target.value)} placeholder="e.g. 18000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tx-date">Date</Label>
              <Input id="tx-date" type="date" max={today()} value={form.date} onChange={(e) => field("date", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="tx-type">Type</Label>
              <select id="tx-type" value={form.type} onChange={(e) => field("type", e.target.value)} className={selectCls}>
                {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tx-method">Method</Label>
              <select id="tx-method" value={form.method} onChange={(e) => field("method", e.target.value)} className={selectCls}>
                {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tx-status">Status</Label>
            <select id="tx-status" value={form.status} onChange={(e) => field("status", e.target.value)} className={selectCls}>
              {STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>

          {error && <p className="flex items-center gap-1.5 text-sm font-medium text-destructive"><AlertCircle className="size-4" /> {error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient" disabled={busy}>
              {busy ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : isEdit ? "Save changes" : "Record payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
