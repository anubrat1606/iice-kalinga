"use client";

import * as React from "react";
import { useQueryParamInit } from "@/lib/use-query-param";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Award,
  Ban,
  Check,
  Copy,
  ExternalLink,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  certificates as seed,
  certificateStatusMeta,
  courseCode,
  type Certificate,
} from "@/data/certificates";
import { courses } from "@/data/courses";
import {
  fetchCertificates,
  issueCertificate,
  setCertificateStatus,
} from "@/lib/api/certificates";
import { initials, cn } from "@/lib/utils";

type Filter = "all" | "valid" | "revoked";

export function CertificatesManager() {
  const [data, setData] = React.useState<Certificate[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  useQueryParamInit(setQuery);
  const [filter, setFilter] = React.useState<Filter>("all");
  const [issueOpen, setIssueOpen] = React.useState(false);
  const [copied, setCopied] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchCertificates()
      .then((rows) => {
        if (active) {
          setData(rows);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setData(seed);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = data.filter((c) => {
    const q = query.trim().toLowerCase();
    const mStatus = filter === "all" || c.status === filter;
    const mQuery = !q || c.studentName.toLowerCase().includes(q) || c.course.toLowerCase().includes(q) || c.number.toLowerCase().includes(q);
    return mStatus && mQuery;
  });

  const stats = [
    { label: "Total issued", value: String(data.length), tone: "text-foreground" },
    { label: "Valid", value: String(data.filter((c) => c.status === "valid").length), tone: "text-success" },
    { label: "Revoked", value: String(data.filter((c) => c.status === "revoked").length), tone: "text-destructive" },
  ];

  const setStatus = (number: string, status: "valid" | "revoked") => {
    setData((prev) => prev.map((c) => (c.number === number ? { ...c, status } : c)));
    void setCertificateStatus(number, status);
  };
  const issue = (cert: Certificate) => {
    setData((prev) => [cert, ...prev]);
    setIssueOpen(false);
    void issueCertificate(cert);
  };

  const copyLink = (number: string) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/verify-certificate?number=${encodeURIComponent(number)}`;
    navigator.clipboard?.writeText(url);
    setCopied(number);
    setTimeout(() => setCopied((c) => (c === number ? null : c)), 1800);
  };

  const filters: Array<{ key: Filter; label: string }> = [
    { key: "all", label: "All" },
    { key: "valid", label: "Valid" },
    { key: "revoked", label: "Revoked" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="card-surface p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn("mt-1 font-display text-xl font-bold tabular-nums", s.tone)}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by student, course, number…" className="pl-10" aria-label="Search certificates" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {filters.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={cn("relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer", active ? "text-white" : "text-muted-foreground hover:text-foreground")}
                >
                  {active && <motion.span layoutId="cert-filter" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {f.label}
                </button>
              );
            })}
          </div>
          <Button variant="gradient" className="shrink-0" onClick={() => setIssueOpen(true)}>
            <Plus className="size-4" /> Issue certificate
          </Button>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Certificate</th>
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="hidden px-5 py-3 font-medium lg:table-cell">Course</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Completed</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="w-10 px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={`sk-${i}`}>
                      <td className="px-5 py-3"><Skeleton className="h-3.5 w-40" /></td>
                      <td className="px-5 py-3"><Skeleton className="h-3.5 w-28" /></td>
                      <td className="hidden px-5 py-3 lg:table-cell"><Skeleton className="h-3 w-32" /></td>
                      <td className="hidden px-5 py-3 md:table-cell"><Skeleton className="h-3 w-24" /></td>
                      <td className="px-5 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                      <td className="px-5 py-3" />
                    </tr>
                  ))
                : filtered.map((c) => {
                    const meta = certificateStatusMeta[c.status];
                    return (
                      <tr key={c.number} className="transition-colors hover:bg-accent/40">
                        <td className="px-5 py-3">
                          <Link href={`/certificate/${encodeURIComponent(c.number)}`} className="font-mono text-xs font-medium transition-colors hover:text-primary">
                            {c.number}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">Grade {c.grade}</p>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-[0.65rem] font-semibold text-white">{initials(c.studentName)}</span>
                            <span className="font-medium">{c.studentName}</span>
                          </div>
                        </td>
                        <td className="hidden px-5 py-3 text-muted-foreground lg:table-cell">{c.course}</td>
                        <td className="hidden px-5 py-3 text-muted-foreground md:table-cell">
                          {c.completionDate ? new Date(c.completionDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                        </td>
                        <td className="px-5 py-3">
                          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", meta.badge)}>
                            <span className={cn("size-1.5 rounded-full", meta.dot)} />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button aria-label={`Actions for ${c.number}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent cursor-pointer">
                                <MoreHorizontal className="size-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/certificate/${encodeURIComponent(c.number)}`}>
                                  <ExternalLink /> View certificate
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => copyLink(c.number)}>
                                {copied === c.number ? <Check /> : <Copy />} {copied === c.number ? "Copied!" : "Copy verify link"}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {c.status === "valid" ? (
                                <DropdownMenuItem destructive onClick={() => setStatus(c.number, "revoked")}>
                                  <Ban /> Revoke
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => setStatus(c.number, "valid")}>
                                  <RotateCcw /> Restore
                                </DropdownMenuItem>
                              )}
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
            <Award className="size-9 text-muted-foreground/40" />
            <p className="mt-3 font-medium">No certificates found</p>
            <p className="mt-1 text-sm text-muted-foreground">Issue a certificate or adjust your filters.</p>
          </div>
        )}
      </div>

      <IssueDialog open={issueOpen} onOpenChange={setIssueOpen} onIssue={issue} />
    </div>
  );
}

function IssueDialog({
  open,
  onOpenChange,
  onIssue,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onIssue: (c: Certificate) => void;
}) {
  const [form, setForm] = React.useState({ studentName: "", course: courses[0].title, grade: "A" });
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setForm({ studentName: "", course: courses[0].title, grade: "A" });
      setError("");
    }
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.studentName.trim().length < 2) {
      setError("Enter the student's full name.");
      return;
    }
    const year = new Date().getFullYear();
    const number = `IICE-${year}-${courseCode(form.course)}-${String(Math.floor(10000 + Math.random() * 89999))}`;
    onIssue({
      number,
      studentName: form.studentName.trim(),
      course: form.course,
      completionDate: new Date().toISOString().slice(0, 10),
      grade: form.grade,
      status: "valid",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue a certificate</DialogTitle>
          <DialogDescription>A unique, QR-verifiable certificate number is generated automatically.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cert-name">Student name</Label>
            <Input id="cert-name" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} placeholder="e.g. Ananya Mishra" />
          </div>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <div className="space-y-2">
              <Label htmlFor="cert-course">Course</Label>
              <select id="cert-course" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15">
                {courses.map((c) => (
                  <option key={c.slug} value={c.title}>{c.title}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cert-grade">Grade</Label>
              <select id="cert-grade" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15">
                {["A+", "A", "B+", "B", "C"].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">
              <Award className="size-4" /> Issue certificate
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
