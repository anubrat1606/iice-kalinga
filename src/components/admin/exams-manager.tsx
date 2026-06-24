"use client";

import * as React from "react";
import { useQueryParamInit } from "@/lib/use-query-param";
import { motion } from "framer-motion";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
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
  exams as seed,
  examStatusMeta,
  sampleResults,
  type ExamRow,
  type ExamStatus,
} from "@/data/admin-exams";
import { courses } from "@/data/courses";
import { fetchExams, createExam, publishExam, deleteExam } from "@/lib/api/exams";
import { Skeleton } from "@/components/ui/skeleton";
import { initials, cn } from "@/lib/utils";

export function ExamsManager() {
  const [data, setData] = React.useState<ExamRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  useQueryParamInit(setQuery);
  const [filter, setFilter] = React.useState<ExamStatus | "all">("all");
  const [detailId, setDetailId] = React.useState<string | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [addOpen, setAddOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetchExams()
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

  const filtered = data.filter((e) => {
    const q = query.trim().toLowerCase();
    const mStatus = filter === "all" || e.status === filter;
    const mQuery = !q || e.title.toLowerCase().includes(q) || e.course.toLowerCase().includes(q) || e.id.toLowerCase().includes(q);
    return mStatus && mQuery;
  });

  const stats = [
    { label: "Total exams", value: String(data.length), tone: "text-foreground" },
    { label: "Scheduled", value: String(data.filter((e) => e.status === "scheduled").length), tone: "text-info" },
    { label: "Completed", value: String(data.filter((e) => e.status === "completed").length), tone: "text-primary" },
    { label: "Registrations", value: String(data.reduce((s, e) => s + e.registrations, 0)), tone: "text-success" },
  ];

  const publish = (id: string) => {
    setData((prev) => prev.map((e) => (e.id === id ? { ...e, status: "published" } : e)));
    void publishExam(id);
  };
  const remove = (id: string) => {
    setData((prev) => prev.filter((e) => e.id !== id));
    void deleteExam(id);
  };
  const add = (exam: ExamRow) => {
    setData((prev) => [exam, ...prev]);
    setAddOpen(false);
    void createExam(exam);
  };

  const detail = data.find((e) => e.id === detailId) ?? null;
  const openDetail = (id: string) => {
    setDetailId(id);
    setDetailOpen(true);
  };

  const filters: Array<{ key: ExamStatus | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "scheduled", label: "Scheduled" },
    { key: "ongoing", label: "Ongoing" },
    { key: "completed", label: "Completed" },
    { key: "published", label: "Published" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search exams…" className="pl-10" aria-label="Search exams" />
        </div>
        <div className="flex items-center justify-between gap-3">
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
                  {active && <motion.span layoutId="exam-filter" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {f.label}
                </button>
              );
            })}
          </div>
          <Button variant="gradient" className="shrink-0" onClick={() => setAddOpen(true)}>
            <Plus className="size-4" /> Create exam
          </Button>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Exam</th>
                <th className="hidden px-5 py-3 font-medium lg:table-cell">Course</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Schedule</th>
                <th className="hidden px-5 py-3 font-medium xl:table-cell">Mode</th>
                <th className="px-5 py-3 text-right font-medium">Regs</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="w-10 px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={`sk-${i}`}>
                      <td className="px-5 py-3">
                        <Skeleton className="h-3.5 w-40" />
                        <Skeleton className="mt-1.5 h-2.5 w-24" />
                      </td>
                      <td className="hidden px-5 py-3 lg:table-cell"><Skeleton className="h-3 w-36" /></td>
                      <td className="hidden px-5 py-3 md:table-cell"><Skeleton className="h-3 w-28" /></td>
                      <td className="hidden px-5 py-3 xl:table-cell"><Skeleton className="h-3 w-16" /></td>
                      <td className="px-5 py-3 text-right"><Skeleton className="ml-auto h-3 w-8" /></td>
                      <td className="px-5 py-3"><Skeleton className="h-5 w-24 rounded-full" /></td>
                      <td className="px-5 py-3" />
                    </tr>
                  ))
                : filtered.map((e) => {
                const meta = examStatusMeta[e.status];
                return (
                  <tr key={e.id} className="transition-colors hover:bg-accent/40">
                    <td className="px-5 py-3">
                      <button onClick={() => openDetail(e.id)} className="text-left cursor-pointer">
                        <span className="block font-medium transition-colors hover:text-primary">{e.title}</span>
                        <span className="block font-mono text-xs text-muted-foreground">{e.id}</span>
                      </button>
                    </td>
                    <td className="hidden px-5 py-3 text-muted-foreground lg:table-cell">{e.course}</td>
                    <td className="hidden px-5 py-3 text-muted-foreground md:table-cell">
                      {e.date} · {e.time}
                    </td>
                    <td className="hidden px-5 py-3 xl:table-cell">
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        {e.mode === "Online" ? <Clock className="size-3.5" /> : <MapPin className="size-3.5" />}
                        {e.mode}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums">{e.registrations}</td>
                    <td className="px-5 py-3">
                      <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", meta.badge)}>
                        <span className={cn("size-1.5 rounded-full", meta.dot)} />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button aria-label={`Actions for ${e.title}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent cursor-pointer">
                            <MoreHorizontal className="size-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openDetail(e.id)}>View results</DropdownMenuItem>
                          {e.status !== "published" && (
                            <DropdownMenuItem onClick={() => publish(e.id)}>
                              <Send /> Publish results
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem destructive onClick={() => remove(e.id)}>
                            <Trash2 /> Delete
                          </DropdownMenuItem>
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
            <CalendarCheck className="size-9 text-muted-foreground/40" />
            <p className="mt-3 font-medium">No exams found</p>
            <p className="mt-1 text-sm text-muted-foreground">Create an exam or adjust your filters.</p>
          </div>
        )}
      </div>

      <ExamResultsDrawer exam={detail} open={detailOpen} onOpenChange={setDetailOpen} onPublish={publish} />
      <CreateExamDialog open={addOpen} onOpenChange={setAddOpen} onAdd={add} />
    </div>
  );
}

function ExamResultsDrawer({
  exam,
  open,
  onOpenChange,
  onPublish,
}: {
  exam: ExamRow | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onPublish: (id: string) => void;
}) {
  if (!exam) return null;
  const meta = examStatusMeta[exam.status];
  const avg = Math.round(sampleResults.reduce((s, r) => s + r.marks, 0) / sampleResults.length);
  const metaGrid = [
    { label: "Date", value: exam.date },
    { label: "Time", value: exam.time },
    { label: "Mode", value: exam.mode },
    { label: "Duration", value: `${exam.durationMins} min` },
    { label: "Total marks", value: String(exam.totalMarks) },
    { label: "Class average", value: `${avg}/${exam.totalMarks}` },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="space-y-3">
          <div className="pr-8">
            <SheetTitle>{exam.title}</SheetTitle>
            <p className="text-sm text-muted-foreground">{exam.course}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", meta.badge)}>
                <span className={cn("size-1.5 rounded-full", meta.dot)} />
                {meta.label}
              </span>
              <span className="font-mono text-xs text-muted-foreground">{exam.id}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-border bg-background/50 p-3">
            {metaGrid.map((m) => (
              <div key={m.label}>
                <p className="text-[0.7rem] text-muted-foreground">{m.label}</p>
                <p className="mt-0.5 text-sm font-medium">{m.value}</p>
              </div>
            ))}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Results · {exam.registrations} registered</h3>
            <span className="text-xs text-muted-foreground">Showing {sampleResults.length}</span>
          </div>
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 font-medium">Student</th>
                <th className="py-2 text-right font-medium">Marks</th>
                <th className="py-2 text-right font-medium">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sampleResults.map((r) => (
                <tr key={r.roll}>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex size-7 items-center justify-center rounded-full bg-gradient-brand text-[0.65rem] font-semibold text-white">{initials(r.name)}</span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{r.name}</p>
                        <p className="font-mono text-xs text-muted-foreground">{r.roll}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 text-right font-medium tabular-nums">
                    {r.marks}/{exam.totalMarks}
                  </td>
                  <td className="py-2.5 text-right">
                    <span className={cn("rounded-md px-1.5 py-0.5 text-xs font-semibold", r.marks >= 50 ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive")}>
                      {r.grade}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-border p-4">
          {exam.status === "published" ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
              <CheckCircle2 className="size-4" /> Results published to students
            </p>
          ) : (
            <Button variant="gradient" className="w-full" onClick={() => onPublish(exam.id)}>
              <Send className="size-4" /> Publish results to students
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function CreateExamDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAdd: (e: ExamRow) => void;
}) {
  const blank = { title: "", course: courses[0].title, date: "", time: "", mode: "Online" as "Online" | "On-campus", totalMarks: "100", fee: "500" };
  const [form, setForm] = React.useState(blank);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setForm(blank);
      setError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!form.title.trim() || !form.date.trim()) {
      setError("Title and date are required.");
      return;
    }
    onAdd({
      id: `EX-2026-${Math.floor(100 + Math.random() * 899)}`,
      title: form.title.trim(),
      course: form.course,
      date: form.date.trim(),
      time: form.time.trim() || "10:00 AM",
      mode: form.mode,
      durationMins: 90,
      totalMarks: Number(form.totalMarks) || 100,
      fee: Number(form.fee) || 0,
      registrations: 0,
      status: "scheduled",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create an exam</DialogTitle>
          <DialogDescription>Schedule a new examination. Students can register once it's saved.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="etitle">Exam title</Label>
            <Input id="etitle" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Module 6 Assessment" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ecourse">Course</Label>
            <select id="ecourse" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15">
              {courses.map((c) => (
                <option key={c.slug} value={c.title}>{c.title}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edate">Date</Label>
              <Input id="edate" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="e.g. 22 Jun 2026" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="etime">Time</Label>
              <Input id="etime" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} placeholder="e.g. 10:00 AM" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="emode">Mode</Label>
              <select id="emode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as "Online" | "On-campus" })} className="h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15">
                <option value="Online">Online</option>
                <option value="On-campus">On-campus</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="emarks">Total marks</Label>
              <Input id="emarks" type="number" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: e.target.value })} />
            </div>
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Create exam</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
