"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Clock,
  Search,
  TriangleAlert,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ChartCard } from "@/components/admin/chart-card";
import { RevenueChart } from "@/components/admin/charts";
import { txnStatusMeta, txnTypeMeta, type TxnType } from "@/data/admin-finance";
import { fetchFinance, type FinanceData } from "@/lib/api/finance";
import { Skeleton } from "@/components/ui/skeleton";
import { formatINR, initials, cn } from "@/lib/utils";

export function FinanceManager() {
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<TxnType | "all">("all");
  const [fin, setFin] = React.useState<FinanceData>({
    summary: { revenue: 0, collected: 0, outstanding: 0, refunds: 0 },
    transactions: [],
    outstanding: [],
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetchFinance()
      .then((d) => {
        if (active) {
          setFin(d);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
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

  const summary = [
    { label: "Total billed", value: formatINR(fin.summary.revenue, { compact: true }), delta: "+18.6%", up: true },
    { label: "Collected", value: formatINR(fin.summary.collected, { compact: true }), delta: `${collectedPct}%`, up: true },
    { label: "Outstanding", value: formatINR(fin.summary.outstanding, { compact: true }), delta: "-3.2%", up: false },
    { label: "Refunds", value: formatINR(fin.summary.refunds, { compact: true }), delta: "0.6%", up: false },
  ];

  const filters: Array<{ key: TxnType | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "payment", label: "Payments" },
    { key: "scholarship", label: "Scholarships" },
    { key: "discount", label: "Discounts" },
    { key: "refund", label: "Refunds" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map((s) => (
          <div key={s.label} className="card-surface p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <span className={cn("inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold", s.up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive")}>
                {s.up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                {s.delta}
              </span>
            </div>
            <p className="mt-1.5 font-display text-2xl font-bold tracking-tight tabular-nums">{s.value}</p>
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
          <RevenueChart />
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
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3.5 w-16" />
                    </div>
                    <Skeleton className="mt-2 h-2.5 w-20" />
                  </li>
                ))
              : fin.outstanding.map((o) => (
              <li key={o.student} className="rounded-xl border border-border bg-background/50 p-3.5">
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm font-medium">{o.student}</p>
                  <p className="shrink-0 font-semibold tabular-nums text-warning">{formatINR(o.due)}</p>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="size-3.5" /> {o.dueDate}
                </p>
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
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {filters.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={cn("relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer", active ? "text-white" : "text-muted-foreground hover:text-foreground")}
                >
                  {active && <motion.span layoutId="finance-filter" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="card-surface mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">Course</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">Method</th>
                  <th className="hidden px-5 py-3 font-medium sm:table-cell">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <tr key={`sk-${i}`}>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Skeleton className="size-9 rounded-full" />
                            <div className="space-y-1.5">
                              <Skeleton className="h-3.5 w-28" />
                              <Skeleton className="h-2.5 w-32" />
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-5 py-3 lg:table-cell"><Skeleton className="h-3 w-32" /></td>
                        <td className="px-5 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                        <td className="hidden px-5 py-3 md:table-cell"><Skeleton className="h-3 w-16" /></td>
                        <td className="hidden px-5 py-3 sm:table-cell"><Skeleton className="h-5 w-16 rounded-full" /></td>
                        <td className="px-5 py-3 text-right"><Skeleton className="ml-auto h-3 w-16" /></td>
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
                      <td className="px-5 py-3">
                        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", tMeta.badge)}>{tMeta.label}</span>
                      </td>
                      <td className="hidden px-5 py-3 text-muted-foreground md:table-cell">{t.method}</td>
                      <td className="hidden px-5 py-3 sm:table-cell">
                        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", sMeta.badge)}>
                          <span className={cn("size-1.5 rounded-full", sMeta.dot)} />
                          {sMeta.label}
                        </span>
                      </td>
                      <td className={cn("px-5 py-3 text-right font-semibold tabular-nums", negative && "text-destructive")}>
                        {negative ? "−" : ""}{formatINR(t.amount)}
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
              <p className="mt-1 text-sm text-muted-foreground">Adjust your search or filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
