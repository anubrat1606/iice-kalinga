"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { feePlan, payments as seedPayments, type PaymentItem } from "@/data/student";
import { studentProfile } from "@/data/student-exams";
import { formatINR, cn } from "@/lib/utils";

type Status = "idle" | "processing" | "success";

/** Real fee data for the logged-in student; falls back to demo content when absent. */
export interface StudentPaymentsData {
  course: string;
  studentName: string;
  roll: string;
  feesTotal: number;
  feesPaid: number;
  items: PaymentItem[];
}

interface ReceiptCtx {
  studentName: string;
  roll: string;
  course: string;
}

const statusMeta: Record<string, { label: string; cls: string; icon: React.ComponentType<{ className?: string }> }> = {
  paid: { label: "Paid", cls: "bg-success/12 text-success", icon: CheckCircle2 },
  due: { label: "Due", cls: "bg-warning/15 text-warning", icon: Clock },
  upcoming: { label: "Upcoming", cls: "bg-muted text-muted-foreground", icon: CalendarClock },
};

function buildReceipt(p: PaymentItem, ctx: ReceiptCtx) {
  return [
    "IICE KALINGA — PAYMENT RECEIPT",
    "================================",
    `Receipt No:    ${p.receiptNo ?? "—"}`,
    `Student:       ${ctx.studentName}`,
    `Roll No:       ${ctx.roll}`,
    `Course:        ${ctx.course}`,
    `Particulars:   ${p.label}`,
    `Amount Paid:   ${formatINR(p.amount)}`,
    `Date:          ${p.date.replace(/^Due\s/, "")}`,
    `Method:        ${p.method ?? "—"}`,
    `Status:        PAID`,
    "================================",
    "Thank you for your payment.",
  ].join("\n");
}

function downloadReceipt(p: PaymentItem, ctx: ReceiptCtx) {
  const blob = new Blob([buildReceipt(p, ctx)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${p.receiptNo ?? "receipt"}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function StudentPayments({ real }: { real?: StudentPaymentsData }) {
  const ctx: ReceiptCtx = {
    studentName: real?.studentName ?? studentProfile.name,
    roll: real?.roll ?? studentProfile.roll,
    course: real?.course ?? feePlan.course,
  };

  const [items, setItems] = React.useState<PaymentItem[]>(real?.items ?? seedPayments);
  const [active, setActive] = React.useState<PaymentItem | null>(null);

  const total = real ? real.feesTotal : items.reduce((s, p) => s + p.amount, 0);
  const paid = items.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const balance = total - paid;
  const paidPct = total > 0 ? Math.round((paid / total) * 100) : 0;

  const markPaid = (id: string, receiptNo: string) => {
    const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    setItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "paid", receiptNo, method: "Razorpay", date: today } : p)),
    );
  };

  const summary = [
    { label: "Total payable", value: formatINR(total), tone: "text-foreground" },
    { label: "Paid to date", value: formatINR(paid), tone: "text-success" },
    { label: "Balance", value: formatINR(balance), tone: balance > 0 ? "text-warning" : "text-success" },
  ];

  return (
    <div className="space-y-6">
      {/* Fee plan summary */}
      <div className="card-surface p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight">Fee plan</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{ctx.course}</p>
          </div>
          <span className="text-sm font-semibold tabular-nums text-muted-foreground">
            {paidPct}% cleared
          </span>
        </div>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-gradient-brand transition-[width] duration-500" style={{ width: `${paidPct}%` }} />
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          {summary.map((s) => (
            <div key={s.label}>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</p>
              <p className={cn("mt-1 font-display text-xl font-bold tabular-nums sm:text-2xl", s.tone)}>{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Installments */}
      <div className="card-surface overflow-hidden">
        <div className="p-5">
          <h2 className="font-display text-base font-semibold tracking-tight">Payment schedule</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Installments, receipts and dues.</p>
        </div>
        <ul className="divide-y divide-border border-t border-border">
          {items.map((p) => {
            const meta = statusMeta[p.status];
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-accent/40">
                <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl", meta.cls)}>
                  <meta.icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.date}
                    {p.receiptNo && <span className="font-mono"> · {p.receiptNo}</span>}
                    {p.method && <span> · {p.method}</span>}
                  </p>
                </div>
                <span className="font-display text-base font-semibold tabular-nums">{formatINR(p.amount)}</span>
                <div className="flex w-full justify-end sm:w-auto">
                  {p.status === "paid" ? (
                    <Button variant="outline" size="sm" onClick={() => downloadReceipt(p, ctx)}>
                      <Download className="size-4" /> Receipt
                    </Button>
                  ) : p.status === "due" ? (
                    <Button variant="gradient" size="sm" onClick={() => setActive(p)}>
                      <Lock className="size-4" /> Pay now
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      <CalendarClock className="size-3.5" /> Not yet due
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-success" /> Payments are processed securely via Razorpay · UPI, cards & net-banking
      </p>

      <PayDialog item={active} ctx={ctx} onClose={() => setActive(null)} onPaid={markPaid} />
    </div>
  );
}

function PayDialog({
  item,
  ctx,
  onClose,
  onPaid,
}: {
  item: PaymentItem | null;
  ctx: ReceiptCtx;
  onClose: () => void;
  onPaid: (id: string, receiptNo: string) => void;
}) {
  const [status, setStatus] = React.useState<Status>("idle");
  const [receipt, setReceipt] = React.useState<PaymentItem | null>(null);

  React.useEffect(() => {
    if (item) {
      setStatus("idle");
      setReceipt(null);
    }
  }, [item]);

  const pay = async () => {
    if (!item) return;
    setStatus("processing");
    // Demo gateway simulation (no Razorpay keys configured). With live keys this
    // is where the Razorpay checkout would open and verify the signature.
    await new Promise((r) => setTimeout(r, 1700));
    const receiptNo = `IICE-RCPT-${Math.floor(1200 + Math.random() * 800)}`;
    const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    onPaid(item.id, receiptNo);
    setReceipt({ ...item, status: "paid", receiptNo, method: "Razorpay", date: today });
    setStatus("success");
  };

  return (
    <Dialog open={!!item} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        {status === "success" && receipt ? (
          <div className="flex flex-col items-center gap-5 py-2 text-center">
            <motion.span
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="inline-flex size-16 items-center justify-center rounded-2xl bg-success/12 text-success"
            >
              <BadgeCheck className="size-8" />
            </motion.span>
            <div>
              <DialogTitle className="text-xl">Payment successful!</DialogTitle>
              <DialogDescription className="mt-1.5">
                Your payment for <span className="font-medium text-foreground">{receipt.label}</span> is confirmed.
              </DialogDescription>
            </div>
            <div className="w-full space-y-2.5 rounded-xl border border-border bg-background/50 p-4 text-left text-sm">
              <Row label="Receipt No" value={receipt.receiptNo!} mono />
              <Row label="Amount paid" value={formatINR(receipt.amount)} />
              <Row label="Method" value={receipt.method!} />
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:flex-row">
              <Button variant="outline" className="flex-1" onClick={() => downloadReceipt(receipt, ctx)}>
                <Download className="size-4" /> Download receipt
              </Button>
              <Button variant="gradient" className="flex-1" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        ) : item ? (
          <>
            <DialogHeader>
              <DialogTitle>Pay {item.label}</DialogTitle>
              <DialogDescription>Complete your installment payment securely.</DialogDescription>
            </DialogHeader>

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="font-display text-xl font-bold tabular-nums">{formatINR(item.amount)}</span>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-border bg-background/50 p-4 text-sm">
              <Row label="Student" value={ctx.studentName} />
              <Row label="Roll No" value={ctx.roll} mono />
              <Row label="Course" value={ctx.course} />
            </div>

            <Button variant="gradient" size="lg" onClick={pay} disabled={status === "processing"} className="w-full">
              {status === "processing" ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Processing payment…
                </>
              ) : (
                <>
                  <Lock className="size-4" /> Pay {formatINR(item.amount)}
                </>
              )}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-success" /> Secured by Razorpay · UPI, cards & net-banking
            </p>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={mono ? "font-mono font-medium" : "font-medium"}>{value}</span>
    </div>
  );
}
