"use client";

import * as React from "react";
import { useQueryParamInit } from "@/lib/use-query-param";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  Flag,
  GraduationCap,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Sparkles,
  StickyNote,
  UserPlus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { leads as seedLeads, leadStatusMeta, counselors, type Lead, type LeadEventType } from "@/data/leads";
import { leadStatuses, type LeadStatus } from "@/config/site";
import { fetchLeads, updateLeadStatus, assignLead, addLeadNote, createLead } from "@/lib/api/leads";
import { courses } from "@/data/courses";
import { batchesForCourseTitle } from "@/data/programs";
import { validateInquiry, type InquiryInput } from "@/lib/validation";
import { toCSV, downloadCSV } from "@/lib/export";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { formatINR, initials, cn } from "@/lib/utils";

const eventIcon: Record<LeadEventType, React.ComponentType<{ className?: string }>> = {
  created: Sparkles,
  status: Flag,
  note: StickyNote,
  call: Phone,
  assignment: UserPlus,
  whatsapp: MessageCircle,
};

export function LeadsCrm() {
  const [data, setData] = React.useState<Lead[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  useQueryParamInit(setQuery);
  const [filter, setFilter] = React.useState<LeadStatus | "all">("all");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const [addOpen, setAddOpen] = React.useState(false);

  // Load from the live API (/api/admin/leads). Falls back to bundled seed data
  // if the request fails so the CRM is never empty.
  React.useEffect(() => {
    let active = true;
    fetchLeads()
      .then((leads) => {
        if (active) {
          setData(leads);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setData(seedLeads);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((l) => {
      const matchStatus = filter === "all" || l.status === filter;
      const matchQuery =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.course.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [data, query, filter]);

  const stats = React.useMemo(() => {
    const byStatus = (s: LeadStatus) => data.filter((l) => l.status === s).length;
    const pipeline = data
      .filter((l) => !["enrolled", "rejected"].includes(l.status))
      .reduce((sum, l) => sum + l.value, 0);
    const enrolled = byStatus("enrolled");
    const conversion = data.length ? Math.round((enrolled / data.length) * 100) : 0;
    return [
      { label: "Total leads", value: String(data.length), tone: "text-foreground" },
      { label: "New", value: String(byStatus("new")), tone: "text-info" },
      { label: "Follow-up", value: String(byStatus("follow_up")), tone: "text-warning" },
      { label: "Enrolled", value: String(enrolled), tone: "text-success" },
      { label: "Pipeline value", value: formatINR(pipeline, { compact: true }), tone: "text-foreground" },
      { label: "Conversion", value: `${conversion}%`, tone: "text-primary" },
    ];
  }, [data]);

  const selected = data.find((l) => l.id === selectedId) ?? null;

  const openLead = (id: string) => {
    setSelectedId(id);
    setOpen(true);
  };

  const pushEvent = (id: string, type: LeadEventType, text: string) => {
    setData((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              lastActivity: "Just now",
              events: [{ id: `e-${Date.now()}`, type, text, by: "Admin", at: "Just now" }, ...l.events],
            }
          : l,
      ),
    );
  };

  const changeStatus = (id: string, status: LeadStatus) => {
    setData((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    pushEvent(id, "status", `Status changed to ${leadStatusMeta[status].label}`);
    void updateLeadStatus(id, status);
  };

  const assign = (id: string, owner: string | null) => {
    setData((prev) => prev.map((l) => (l.id === id ? { ...l, assignedTo: owner } : l)));
    pushEvent(id, "assignment", owner ? `Assigned to ${owner}` : "Unassigned");
    void assignLead(id, owner);
  };

  const addNote = (id: string, text: string) => {
    pushEvent(id, "note", text);
    void addLeadNote(id, text);
  };

  const addLead = async (input: InquiryInput) => {
    const lead = await createLead({ ...input, source: "Manual" });
    setData((prev) => [lead, ...prev]);
    setAddOpen(false);
  };

  const tabs: Array<{ key: LeadStatus | "all"; label: string }> = [
    { key: "all", label: "All" },
    ...leadStatuses.map((s) => ({ key: s, label: leadStatusMeta[s].label })),
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="card-surface p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn("mt-1 font-display text-xl font-bold tabular-nums", s.tone)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, course…"
            className="pl-10"
            aria-label="Search leads"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key)}
                className={cn(
                  "relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                  active ? "text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="lead-filter"
                    className="absolute inset-0 -z-10 rounded-full bg-gradient-brand"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {t.label}
              </button>
            );
          })}
        </div>
        <Button
          variant="outline"
          className="shrink-0"
          onClick={() =>
            downloadCSV(
              "iice-leads",
              toCSV(filtered, [
                { key: "id", label: "Lead ID" },
                { key: "name", label: "Name" },
                { key: "phone", label: "Phone" },
                { key: "email", label: "Email" },
                { key: "city", label: "City" },
                { key: "course", label: "Course" },
                { key: "status", label: "Status" },
                { key: "source", label: "Source" },
                { key: "assignedTo", label: "Owner" },
                { key: "value", label: "Value" },
                { key: "createdAt", label: "Created" },
              ]),
            )
          }
        >
          <Download className="size-4" /> Export
        </Button>
        <Button variant="gradient" className="shrink-0" onClick={() => setAddOpen(true)}>
          <UserPlus className="size-4" /> Add lead
        </Button>
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Lead</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Course</th>
                <th className="hidden px-5 py-3 font-medium xl:table-cell">Source</th>
                <th className="hidden px-5 py-3 font-medium lg:table-cell">Owner</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Score</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Value</th>
                <th className="w-10 px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={`sk-${i}`}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Skeleton className="size-9 rounded-full" />
                          <div className="space-y-1.5">
                            <Skeleton className="h-3.5 w-28" />
                            <Skeleton className="h-2.5 w-36" />
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-5 py-3.5 sm:table-cell"><Skeleton className="h-3 w-32" /></td>
                      <td className="hidden px-5 py-3.5 xl:table-cell"><Skeleton className="h-3 w-16" /></td>
                      <td className="hidden px-5 py-3.5 lg:table-cell"><Skeleton className="h-3 w-24" /></td>
                      <td className="hidden px-5 py-3.5 md:table-cell"><Skeleton className="h-3 w-10" /></td>
                      <td className="px-5 py-3.5"><Skeleton className="h-5 w-20 rounded-full" /></td>
                      <td className="px-5 py-3.5"><Skeleton className="ml-auto h-3 w-16" /></td>
                      <td className="px-5 py-3.5" />
                    </tr>
                  ))
                : filtered.map((lead) => (
                <tr
                  key={lead.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open lead ${lead.name}`}
                  onClick={() => openLead(lead.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openLead(lead.id);
                    }
                  }}
                  className="cursor-pointer transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/70"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                        {initials(lead.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{lead.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{lead.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-5 py-3 text-muted-foreground sm:table-cell">{lead.course}</td>
                  <td className="hidden px-5 py-3 text-muted-foreground xl:table-cell">{lead.source}</td>
                  <td className="hidden px-5 py-3 lg:table-cell">
                    {lead.assignedTo ? (
                      <span className="text-muted-foreground">{lead.assignedTo}</span>
                    ) : (
                      <span className="text-xs italic text-muted-foreground/60">Unassigned</span>
                    )}
                  </td>
                  <td className="hidden px-5 py-3 md:table-cell">
                    <ScoreMeter score={lead.score} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-medium tabular-nums">{formatINR(lead.value)}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    <ChevronRight className="size-4" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="size-9 text-muted-foreground/40" />
            <p className="mt-3 font-medium">No leads match your filters</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different status or search term.</p>
          </div>
        )}
      </div>

      <LeadDetailSheet
        lead={selected}
        open={open}
        onOpenChange={setOpen}
        onStatus={changeStatus}
        onAssign={assign}
        onAddNote={addNote}
      />

      <AddLeadDialog open={addOpen} onOpenChange={setAddOpen} onAdd={addLead} />
    </div>
  );
}

function AddLeadDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAdd: (input: InquiryInput) => Promise<void>;
}) {
  const empty: InquiryInput = { name: "", phone: "", email: "", city: "", course: courses[0]?.title ?? "", message: "" };
  const [form, setForm] = React.useState<InquiryInput>(empty);
  const [errors, setErrors] = React.useState<Partial<Record<keyof InquiryInput, string>>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setForm(empty);
      setErrors({});
      setError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const selectCls =
    "h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { valid, errors: e2 } = validateInquiry(form);
    if (!valid) {
      setErrors(e2);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await onAdd(form);
    } catch (err) {
      setError((err as Error).message || "Failed to create lead.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add lead</DialogTitle>
          <DialogDescription>Manually log an admissions enquiry into the pipeline.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="lname">Full name</Label>
              <Input id="lname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ananya Mishra" />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lemail">Email</Label>
              <Input id="lemail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lphone">Phone</Label>
              <Input id="lphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit number" />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lcity">City</Label>
              <Input id="lcity" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Bhilai" />
              {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lcourse">Course interested in</Label>
            <select id="lcourse" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className={selectCls}>
              {courses.map((c) => (
                <option key={c.slug} value={c.title}>{c.title}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lmessage">Message (optional)</Label>
            <Textarea id="lmessage" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Notes about this enquiry…" />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
              Add lead
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ScoreMeter({ score }: { score: number }) {
  const color = score >= 75 ? "bg-success" : score >= 50 ? "bg-warning" : "bg-muted-foreground/50";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-medium tabular-nums text-muted-foreground">{score}</span>
    </div>
  );
}

function LeadDetailSheet({
  lead,
  open,
  onOpenChange,
  onStatus,
  onAssign,
  onAddNote,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onStatus: (id: string, s: LeadStatus) => void;
  onAssign: (id: string, owner: string | null) => void;
  onAddNote: (id: string, text: string) => void;
}) {
  const [note, setNote] = React.useState("");
  const [enrollOpen, setEnrollOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) { setNote(""); setEnrollOpen(false); }
  }, [open, lead?.id]);

  if (!lead) return null;

  const quickActions = [
    { icon: Phone, label: "Call", href: `tel:${lead.phone.replace(/\s/g, "")}` },
    { icon: MessageCircle, label: "WhatsApp", href: `https://wa.me/${lead.phone.replace(/\D/g, "")}` },
    { icon: Mail, label: "Email", href: `mailto:${lead.email}` },
  ];

  const meta = [
    { label: "Course", value: lead.course },
    { label: "Source", value: lead.source },
    { label: "City", value: lead.city },
    { label: "Phone", value: lead.phone },
    { label: "Value", value: formatINR(lead.value) },
    { label: "Created", value: lead.createdAt },
  ];

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="space-y-0">
          <div className="flex items-start gap-3.5 pr-8">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-sm font-semibold text-white">
              {initials(lead.name)}
            </span>
            <div className="min-w-0">
              <SheetTitle className="truncate">{lead.name}</SheetTitle>
              <p className="truncate text-sm text-muted-foreground">{lead.email}</p>
              <div className="mt-2 flex items-center gap-2">
                <StatusBadge status={lead.status} />
                <span className="font-mono text-xs text-muted-foreground">{lead.id}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {quickActions.map((a) => (
              <a
                key={a.label}
                href={a.href}
                target={a.label !== "Call" ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-background/50 py-2.5 text-xs font-medium transition-colors hover:border-primary/30 hover:bg-accent cursor-pointer"
              >
                <a.icon className="size-4 text-primary" />
                {a.label}
              </a>
            ))}
          </div>

          {lead.status !== "enrolled" && lead.status !== "rejected" && (
            <button
              type="button"
              onClick={() => setEnrollOpen(true)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
            >
              <GraduationCap className="size-4" /> Enroll as Student
            </button>
          )}
          {lead.status === "enrolled" && (
            <p className="mt-3 flex items-center justify-center gap-1.5 text-sm font-medium text-success">
              <CheckCircle2 className="size-4" /> Already enrolled as a student
            </p>
          )}
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Pipeline */}
          <section>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Pipeline stage</p>
            <div className="flex flex-wrap gap-1.5">
              {leadStatuses.map((s) => {
                const active = lead.status === s;
                const m = leadStatusMeta[s];
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onStatus(lead.id, s)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition-all cursor-pointer",
                      active
                        ? cn(m.badge, "ring-transparent")
                        : "text-muted-foreground ring-border hover:bg-accent",
                    )}
                  >
                    <span className={cn("size-1.5 rounded-full", active ? m.dot : "bg-muted-foreground/40")} />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Owner */}
          <section className="flex items-center justify-between rounded-xl border border-border bg-background/50 p-3.5">
            <div>
              <p className="text-xs text-muted-foreground">Assigned counsellor</p>
              <p className="mt-0.5 text-sm font-medium">{lead.assignedTo ?? "Unassigned"}</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <UserPlus className="size-4" /> Reassign
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Assign to</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {counselors.map((c) => (
                  <DropdownMenuItem key={c} onClick={() => onAssign(lead.id, c)}>
                    {c}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onAssign(lead.id, null)}>Unassign</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </section>

          {/* Meta */}
          <section className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-border bg-background/50 p-4">
            {meta.map((m) => (
              <div key={m.label}>
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="mt-0.5 text-sm font-medium">{m.value}</p>
              </div>
            ))}
          </section>

          {/* Add note */}
          <section>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Log a note</p>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note, call summary, or next step…"
              className="min-h-[80px]"
            />
            <div className="mt-2.5 flex items-center justify-between">
              <button className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer">
                <CalendarPlus className="size-4" /> Schedule follow-up
              </button>
              <Button
                size="sm"
                variant="gradient"
                disabled={!note.trim()}
                onClick={() => {
                  onAddNote(lead.id, note.trim());
                  setNote("");
                }}
              >
                <Plus className="size-4" /> Add note
              </Button>
            </div>
          </section>

          {/* Timeline */}
          <section>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Timeline</p>
            <ol className="space-y-4">
              <AnimatePresence initial={false}>
                {lead.events.map((ev, i) => {
                  const Icon = eventIcon[ev.type];
                  return (
                    <motion.li
                      key={ev.id}
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="relative flex gap-3.5 pl-1"
                    >
                      {i !== lead.events.length - 1 && (
                        <span className="absolute left-[15px] top-8 h-[calc(100%-12px)] w-px bg-border" />
                      )}
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
                        <Icon className="size-4" />
                      </span>
                      <div className="-mt-0.5 pb-1">
                        <p className="text-sm leading-snug">{ev.text}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {ev.by} · {ev.at}
                        </p>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ol>
          </section>
        </div>
      </SheetContent>
    </Sheet>

    {lead && (
      <EnrollDialog
        lead={lead}
        open={enrollOpen}
        onOpenChange={setEnrollOpen}
        onEnrolled={(id) => {
          onStatus(id, "enrolled");
          setEnrollOpen(false);
        }}
      />
    )}
    </>
  );
}

function EnrollDialog({
  lead,
  open,
  onOpenChange,
  onEnrolled,
}: {
  lead: Lead;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onEnrolled: (id: string) => void;
}) {
  const [course, setCourse] = React.useState(lead.course || courses[0].title);
  const [batch, setBatch] = React.useState("");
  const [feesTotal, setFeesTotal] = React.useState("");
  const [feesPaid, setFeesPaid] = React.useState("0");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<{ studentId: string; password: string } | null>(null);
  const [error, setError] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const batches = React.useMemo(() => batchesForCourseTitle(course), [course]);
  const selectedCourse = courses.find((c) => c.title === course);

  React.useEffect(() => {
    if (open) {
      setCourse(lead.course || courses[0].title);
      setBatch("");
      setFeesTotal(String(selectedCourse?.fees ?? ""));
      setFeesPaid("0");
      setLoading(false);
      setResult(null);
      setError("");
      setCopied(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  React.useEffect(() => {
    const c = courses.find((x) => x.title === course);
    setFeesTotal(String(c?.fees ?? ""));
    setBatch("");
  }, [course]);

  const submit = async () => {
    if (!course) { setError("Select a course."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}/convert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course, batch: batch || batches[0]?.label, feesTotal: Number(feesTotal) || 0, feesPaid: Number(feesPaid) || 0 }),
      });
      const data = await res.json();
      if (!data.ok) { setError(data.message || "Enrollment failed."); return; }
      setResult({ studentId: data.studentId, password: data.password });
      onEnrolled(lead.id);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyCredentials = () => {
    if (!result) return;
    navigator.clipboard.writeText(`Student ID: ${result.studentId}\nEmail: ${lead.email}\nPassword: ${result.password}`).catch(() => null);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enroll {lead.name} as Student</DialogTitle>
          <DialogDescription>
            Creates a student record and portal login. Credentials are sent via SMS and email automatically.
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-success/30 bg-success/8 p-4 text-center">
              <CheckCircle2 className="mx-auto size-8 text-success" />
              <p className="mt-2 font-semibold text-success">Enrollment successful!</p>
              <p className="mt-1 text-sm text-muted-foreground">Credentials sent to {lead.phone} and {lead.email}</p>
            </div>
            <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-4 font-mono text-sm">
              <p><span className="text-muted-foreground">Roll No:</span> {result.studentId}</p>
              <p><span className="text-muted-foreground">Email:</span> {lead.email}</p>
              <p><span className="text-muted-foreground">Password:</span> {result.password}</p>
            </div>
            <Button variant="outline" className="w-full" onClick={copyCredentials}>
              {copied ? <CheckCircle2 className="size-4 text-success" /> : <Copy className="size-4" />}
              {copied ? "Copied!" : "Copy credentials"}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="enroll-course">Course</Label>
              <select
                id="enroll-course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
              >
                {courses.map((c) => (
                  <option key={c.slug} value={c.title}>{c.stream} — {c.title}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="enroll-batch">Batch</Label>
              <select
                id="enroll-batch"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
              >
                <option value="">Select batch…</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.label}>{b.label} · {b.time}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="enroll-total">Total Fee (₹)</Label>
                <Input id="enroll-total" type="number" value={feesTotal} onChange={(e) => setFeesTotal(e.target.value)} placeholder="18000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="enroll-paid">Initial Paid (₹)</Label>
                <Input id="enroll-paid" type="number" value={feesPaid} onChange={(e) => setFeesPaid(e.target.value)} placeholder="0" />
              </div>
            </div>
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {result ? "Close" : "Cancel"}
          </Button>
          {!result && (
            <Button variant="gradient" onClick={submit} disabled={loading}>
              {loading ? <Loader2 className="size-4 animate-spin" /> : <GraduationCap className="size-4" />}
              {loading ? "Enrolling…" : "Confirm Enrollment"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
