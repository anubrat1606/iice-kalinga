"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, ScrollText, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { auditLog, auditActionMeta, type AuditAction } from "@/data/admin-audit";
import { initials, cn } from "@/lib/utils";

export function AuditLog() {
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<AuditAction | "all">("all");

  const filtered = auditLog.filter((e) => {
    const q = query.trim().toLowerCase();
    const mAction = filter === "all" || e.action === filter;
    const mQuery =
      !q ||
      e.actor.toLowerCase().includes(q) ||
      e.target.toLowerCase().includes(q) ||
      e.id.toLowerCase().includes(q);
    return mAction && mQuery;
  });

  const filters: Array<{ key: AuditAction | "all"; label: string }> = [
    { key: "all", label: "All" },
    ...(Object.keys(auditActionMeta) as AuditAction[]).map((k) => ({ key: k, label: auditActionMeta[k].label })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search actor, target, ID…" className="pl-10" aria-label="Search audit log" />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={cn("relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer", active ? "text-white" : "text-muted-foreground hover:text-foreground")}
              >
                {active && <motion.span layoutId="audit-filter" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Actor</th>
                <th className="px-5 py-3 font-medium">Action</th>
                <th className="px-5 py-3 font-medium">Target</th>
                <th className="hidden px-5 py-3 font-medium lg:table-cell">Change</th>
                <th className="hidden px-5 py-3 text-right font-medium md:table-cell">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((e) => {
                const meta = auditActionMeta[e.action];
                return (
                  <tr key={e.id} className="align-top transition-colors hover:bg-accent/40">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                          {e.actor === "System" ? "SY" : initials(e.actor)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{e.actor}</p>
                          <p className="truncate text-xs text-muted-foreground">{e.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", meta.badge)}>{meta.label}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium">{e.target}</p>
                      <p className="font-mono text-xs text-muted-foreground">{e.id}</p>
                    </td>
                    <td className="hidden px-5 py-3.5 lg:table-cell">
                      {e.field ? (
                        <div className="text-xs">
                          <p className="text-muted-foreground">{e.field}</p>
                          <p className="mt-1 flex items-center gap-1.5">
                            <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-destructive line-through">{e.before}</span>
                            <ArrowRight className="size-3 text-muted-foreground" />
                            <span className="rounded bg-success/10 px-1.5 py-0.5 text-success">{e.after}</span>
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground/60">—</span>
                      )}
                    </td>
                    <td className="hidden px-5 py-3.5 text-right md:table-cell">
                      <p className="text-sm">{e.at}</p>
                      <p className="font-mono text-xs text-muted-foreground">{e.ip}</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <ScrollText className="size-9 text-muted-foreground/40" />
            <p className="mt-3 font-medium">No matching entries</p>
            <p className="mt-1 text-sm text-muted-foreground">Adjust your search or action filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
