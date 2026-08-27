"use client";

import * as React from "react";
import { useQueryParamInit } from "@/lib/use-query-param";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Ban,
  CalendarClock,
  CheckCircle2,
  FileSpreadsheet,
  GraduationCap,
  KeyRound,
  Loader2,
  MoreHorizontal,
  Pencil,
  Percent,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  UploadCloud,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  students as seed,
  studentStatusMeta,
  type StudentRecord,
  type StudentStatus,
  type Installment,
} from "@/data/admin-students";
import { courses as staticCourses } from "@/data/courses";
import { batchesForCourseTitle } from "@/data/programs";
import { fetchStudents, createStudent, bulkCreateStudents, setStudentStatus, deleteStudent, editStudent, setStudentCredentials } from "@/lib/api/students";
import { fetchCourses } from "@/lib/api/courses";
import { recordTransaction } from "@/lib/api/finance";
import { resplitPendingInstallments } from "@/lib/finance";
import { isEmail } from "@/lib/validation";
import { Skeleton } from "@/components/ui/skeleton";
import { toCSV, downloadCSV } from "@/lib/export";
import { formatINR, initials, cn } from "@/lib/utils";

/** Minimal course shape these forms need — sourced live from the DB (admin-editable fees), falling back to the static catalog offline. */
type CourseOption = { slug: string; title: string; fees: number; stream: string };
const staticCourseOptions: CourseOption[] = staticCourses.map((c) => ({ slug: c.slug, title: c.title, fees: c.fees, stream: c.stream }));

export function StudentsManager() {
  const [data, setData] = React.useState<StudentRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  useQueryParamInit(setQuery);
  const [filter, setFilter] = React.useState<StudentStatus | "all">("all");
  const [courseFilter, setCourseFilter] = React.useState<string>("all");
  const [batchFilter, setBatchFilter] = React.useState<string>("all");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [detailId, setDetailId] = React.useState<string | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [addOpen, setAddOpen] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);
  const [courses, setCourses] = React.useState<CourseOption[]>(staticCourseOptions);

  React.useEffect(() => {
    let active = true;
    fetchCourses()
      .then((rows) => {
        if (active && rows.length) setCourses(rows.map((c) => ({ slug: c.id, title: c.title, fees: c.fees, stream: c.stream })));
      })
      .catch(() => {
        /* keep static fallback */
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchStudents()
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

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((s) => {
      const mStatus = filter === "all" || s.status === filter;
      const mCourse = courseFilter === "all" || s.course === courseFilter;
      const mBatch = batchFilter === "all" || s.batch.toLowerCase().includes(batchFilter.toLowerCase());
      const mQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.course.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q);
      return mStatus && mCourse && mBatch && mQuery;
    });
  }, [data, query, filter, courseFilter, batchFilter]);

  const stats = React.useMemo(() => {
    const active = data.filter((s) => s.status === "active").length;
    const collected = data.reduce((s, r) => s + r.feesPaid, 0);
    const billed = data.reduce((s, r) => s + r.feesTotal, 0);
    return [
      { label: "Total students", value: String(data.length), tone: "text-foreground" },
      { label: "Active", value: String(active), tone: "text-success" },
      { label: "Suspended", value: String(data.length - active), tone: "text-destructive" },
      { label: "Fees collected", value: `${billed ? Math.round((collected / billed) * 100) : 0}%`, tone: "text-primary" },
    ];
  }, [data]);

  const allSelected = filtered.length > 0 && filtered.every((s) => selected.has(s.id));
  const someSelected = filtered.some((s) => selected.has(s.id));

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) filtered.forEach((s) => next.delete(s.id));
      else filtered.forEach((s) => next.add(s.id));
      return next;
    });
  };
  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const setStatusFor = (ids: string[], status: StudentStatus) => {
    setData((prev) => prev.map((s) => (ids.includes(s.id) ? { ...s, status } : s)));
    ids.forEach((id) => void setStudentStatus(id, status));
  };
  const removeStudents = (ids: string[]) => {
    setData((prev) => prev.filter((s) => !ids.includes(s.id)));
    setSelected(new Set());
    ids.forEach((id) => void deleteStudent(id));
  };

  const bulk = Array.from(selected);
  const openDetail = (id: string) => {
    setDetailId(id);
    setDetailOpen(true);
  };
  const detail = data.find((s) => s.id === detailId) ?? null;

  const addStudent = async (s: StudentRecord, password?: string) => {
    setData((prev) => [s, ...prev]);
    setAddOpen(false);
    await createStudent(s);
    if (password) await setStudentCredentials(s.id, { email: s.email, password });
  };

  const importStudents = (rows: StudentRecord[]) => {
    setData((prev) => [...rows, ...prev]);
    setImportOpen(false);
    void bulkCreateStudents(rows);
  };

  const applyEdit = (id: string, fields: Partial<StudentRecord>) => {
    setData((prev) => prev.map((s) => (s.id === id ? { ...s, ...fields } : s)));
    return editStudent(id, fields);
  };
  const applyCredentials = (id: string, payload: { email?: string; password?: string }) => {
    if (payload.email) setData((prev) => prev.map((s) => (s.id === id ? { ...s, email: payload.email! } : s)));
    return setStudentCredentials(id, payload);
  };
  const applyDiscount = (id: string, amount: number) => {
    setData((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const feesTotal = Math.max(0, s.feesTotal - amount);
        const outstanding = Math.max(0, feesTotal - s.feesPaid);
        const installments = s.installments?.length
          ? resplitPendingInstallments(s.installments, outstanding)
          : s.installments;
        return { ...s, feesTotal, installments };
      }),
    );
    return recordTransaction({ studentId: id, amount, type: "discount", method: "Adjustment", status: "success" });
  };
  const applyInstallments = (id: string, installments: Installment[], feesPaid?: number) =>
    setData((prev) =>
      prev.map((s) => (s.id === id ? { ...s, installments, ...(feesPaid != null ? { feesPaid } : {}) } : s)),
    );

  const filters: Array<{ key: StudentStatus | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "suspended", label: "Suspended" },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
            placeholder="Search students…"
            className="pl-10"
            aria-label="Search students"
          />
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
                  className={cn(
                    "relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                    active ? "text-white" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="student-filter"
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-brand"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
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
                "iice-students",
                toCSV(filtered, [
                  { key: "id", label: "Student ID" },
                  { key: "name", label: "Name" },
                  { key: "email", label: "Email" },
                  { key: "phone", label: "Phone" },
                  { key: "city", label: "City" },
                  { key: "course", label: "Course" },
                  { key: "batch", label: "Batch" },
                  { key: "status", label: "Status" },
                  { key: "attendance", label: "Attendance %" },
                  { key: "feesPaid", label: "Fees Paid" },
                  { key: "feesTotal", label: "Fees Total" },
                ]),
              )
            }
          >
            <FileSpreadsheet className="size-4" /> Export CSV
          </Button>
          <Button variant="outline" className="shrink-0" onClick={() => setImportOpen(true)}>
            <Upload className="size-4" /> Import
          </Button>
          <Button variant="gradient" className="shrink-0" onClick={() => setAddOpen(true)}>
            <UserPlus className="size-4" /> Add student
          </Button>
        </div>
      </div>

      {/* Course + Batch filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={courseFilter}
          onChange={(e) => { setCourseFilter(e.target.value); setBatchFilter("all"); }}
          className="h-9 rounded-xl border border-input bg-background/60 px-3 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
          aria-label="Filter by course"
        >
          <option value="all">All courses</option>
          {courses.map((c) => <option key={c.slug} value={c.title}>{c.stream} — {c.title}</option>)}
        </select>
        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="h-9 rounded-xl border border-input bg-background/60 px-3 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
          aria-label="Filter by batch"
        >
          <option value="all">Morning & Afternoon</option>
          <option value="morning">Morning only</option>
          <option value="afternoon">Afternoon only</option>
        </select>
        {(courseFilter !== "all" || batchFilter !== "all") && (
          <button
            type="button"
            onClick={() => { setCourseFilter("all"); setBatchFilter("all"); }}
            className="text-xs text-muted-foreground underline-offset-2 hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        )}
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} student{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Bulk bar */}
      <AnimatePresence>
        {bulk.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5"
          >
            <span className="text-sm font-medium">{bulk.length} selected</span>
            <div className="ml-auto flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setStatusFor(bulk, "suspended")}>
                <Ban className="size-4" /> Suspend
              </Button>
              <Button size="sm" variant="outline" onClick={() => setStatusFor(bulk, "active")}>
                <RotateCcw className="size-4" /> Restore
              </Button>
              <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => removeStudents(bulk)}>
                <Trash2 className="size-4" /> Delete
              </Button>
              <button
                onClick={() => setSelected(new Set())}
                aria-label="Clear selection"
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="w-10 px-4 py-3">
                  <Checkbox checked={allSelected} indeterminate={!allSelected && someSelected} onCheckedChange={toggleAll} aria-label="Select all" />
                </th>
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">Course</th>
                <th className="hidden px-4 py-3 font-medium xl:table-cell">Batch</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Attendance</th>
                <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Fees</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="w-10 px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={`sk-${i}`}>
                      <td className="px-4 py-3"><Skeleton className="size-[1.15rem] rounded-md" /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Skeleton className="size-9 rounded-full" />
                          <div className="space-y-1.5">
                            <Skeleton className="h-3.5 w-28" />
                            <Skeleton className="h-2.5 w-20" />
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 lg:table-cell"><Skeleton className="h-3 w-36" /></td>
                      <td className="hidden px-4 py-3 xl:table-cell"><Skeleton className="h-3 w-24" /></td>
                      <td className="hidden px-4 py-3 md:table-cell"><Skeleton className="h-3 w-10" /></td>
                      <td className="hidden px-4 py-3 text-right sm:table-cell"><Skeleton className="ml-auto h-3 w-10" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                      <td className="px-4 py-3" />
                    </tr>
                  ))
                : filtered.map((s) => {
                const meta = studentStatusMeta[s.status];
                const isSel = selected.has(s.id);
                return (
                  <tr key={s.id} className={cn("transition-colors hover:bg-accent/40", isSel && "bg-primary/5")}>
                    <td className="px-4 py-3">
                      <Checkbox checked={isSel} onCheckedChange={() => toggleOne(s.id)} aria-label={`Select ${s.name}`} />
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => openDetail(s.id)} className="flex items-center gap-3 text-left cursor-pointer">
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                          {initials(s.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium transition-colors hover:text-primary">{s.name}</span>
                          <span className="block truncate font-mono text-xs text-muted-foreground">{s.id}</span>
                        </span>
                      </button>
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">{s.course}</td>
                    <td className="hidden px-4 py-3 font-mono text-xs text-muted-foreground xl:table-cell">{s.batch}</td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <span className={cn("font-medium tabular-nums", s.attendance >= 75 ? "text-foreground" : "text-destructive")}>
                        {s.attendance}%
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">
                      <span className={s.feesPaid >= s.feesTotal ? "text-success" : "text-muted-foreground"}>
                        {s.feesTotal > 0 ? Math.min(100, Math.round((s.feesPaid / s.feesTotal) * 100)) : s.feesPaid > 0 ? 100 : 0}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", meta.badge)}>
                        <span className={cn("size-1.5 rounded-full", meta.dot)} />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button aria-label={`Actions for ${s.name}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent cursor-pointer">
                            <MoreHorizontal className="size-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openDetail(s.id)}>View profile</DropdownMenuItem>
                          {s.status === "active" ? (
                            <DropdownMenuItem onClick={() => setStatusFor([s.id], "suspended")}>
                              <Ban /> Suspend
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => setStatusFor([s.id], "active")}>
                              <RotateCcw /> Restore
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem destructive onClick={() => removeStudents([s.id])}>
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
            <GraduationCap className="size-9 text-muted-foreground/40" />
            <p className="mt-3 font-medium">No students found</p>
            <p className="mt-1 text-sm text-muted-foreground">Adjust your search or filters.</p>
          </div>
        )}
      </div>

      <StudentDetail student={detail} open={detailOpen} onOpenChange={setDetailOpen} onStatus={(id, st) => setStatusFor([id], st)} onEdit={applyEdit} onCredentials={applyCredentials} onDiscount={applyDiscount} onInstallments={applyInstallments} courses={courses} />
      <AddStudentDialog open={addOpen} onOpenChange={setAddOpen} onAdd={addStudent} courses={courses} />
      <ImportStudentsDialog open={importOpen} onOpenChange={setImportOpen} onImport={importStudents} courses={courses} />
    </div>
  );
}

function StudentDetail({
  student,
  open,
  onOpenChange,
  onStatus,
  onEdit,
  onCredentials,
  onDiscount,
  onInstallments,
  courses,
}: {
  student: StudentRecord | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onStatus: (id: string, s: StudentStatus) => void;
  onEdit: (id: string, fields: Partial<StudentRecord>) => Promise<{ ok: boolean; message?: string }>;
  onCredentials: (id: string, payload: { email?: string; password?: string }) => Promise<{ ok: boolean; message?: string }>;
  onDiscount: (id: string, amount: number) => Promise<{ ok: boolean; message?: string }>;
  onInstallments: (id: string, installments: Installment[], feesPaid?: number) => void;
  courses: CourseOption[];
}) {
  const [discountOpen, setDiscountOpen] = React.useState(false);
  if (!student) return null;
  const meta = studentStatusMeta[student.status];
  const due = student.feesTotal - student.feesPaid;

  const overview = [
    { label: "Email", value: student.email },
    { label: "Phone", value: student.phone },
    { label: "City", value: student.city },
    { label: "Batch", value: student.batch },
    { label: "Joined", value: student.joined },
    { label: "Attendance", value: `${student.attendance}%` },
  ];

  const exams = [
    { title: "Module 2 Assessment", score: "88/100", grade: "A", status: "Passed" },
    { title: "Module 4 Assessment", score: "—", grade: "—", status: "Upcoming" },
  ];

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="space-y-0">
          <div className="flex items-start gap-3.5 pr-8">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-sm font-semibold text-white">
              {initials(student.name)}
            </span>
            <div className="min-w-0">
              <SheetTitle className="truncate">{student.name}</SheetTitle>
              <p className="truncate text-sm text-muted-foreground">{student.email}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", meta.badge)}>
                  <span className={cn("size-1.5 rounded-full", meta.dot)} />
                  {meta.label}
                </span>
                <span className="font-mono text-xs text-muted-foreground">{student.id}</span>
              </div>
            </div>
          </div>
          <div className="mt-4">
            {student.status === "active" ? (
              <Button variant="outline" size="sm" className="w-full text-destructive hover:text-destructive" onClick={() => onStatus(student.id, "suspended")}>
                <Ban className="size-4" /> Suspend student
              </Button>
            ) : (
              <Button variant="outline" size="sm" className="w-full text-success hover:text-success" onClick={() => onStatus(student.id, "active")}>
                <RotateCcw className="size-4" /> Restore student
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <Tabs defaultValue="overview">
            <TabsList className="w-full">
              <TabsTrigger value="overview" className="flex-1">Overview</TabsTrigger>
              <TabsTrigger value="courses" className="flex-1">Courses</TabsTrigger>
              <TabsTrigger value="payments" className="flex-1">Payments</TabsTrigger>
              <TabsTrigger value="exams" className="flex-1">Exams</TabsTrigger>
              <TabsTrigger value="edit" className="flex-1">Edit</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-border bg-background/50 p-4">
                {overview.map((o) => (
                  <div key={o.label}>
                    <p className="text-xs text-muted-foreground">{o.label}</p>
                    <p className="mt-0.5 truncate text-sm font-medium">{o.value}</p>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="courses">
              <ul className="space-y-2.5">
                {student.courses.map((c, i) => (
                  <li key={c} className="flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3.5">
                    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <GraduationCap className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c}</p>
                      <p className="text-xs text-muted-foreground">{i === 0 ? "Primary enrolment" : "Additional"}</p>
                    </div>
                    <span className="text-xs font-medium tabular-nums text-muted-foreground">{[82, 46][i] ?? 30}%</span>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="payments">
              <div className="rounded-xl border border-border bg-background/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Fees collected</span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(student.feesPaid)} <span className="text-muted-foreground">/ {formatINR(student.feesTotal)}</span>
                  </span>
                </div>
                {due > 0 && <p className="mt-2 text-xs text-warning">Outstanding balance: {formatINR(due)}</p>}
              </div>

              <div className="mt-3">
                <InstallmentsPanel student={student} onInstallments={onInstallments} />
              </div>

              <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => setDiscountOpen(true)}>
                <Percent className="size-4" /> Give discount
              </Button>
            </TabsContent>

            <TabsContent value="exams">
              <ul className="space-y-2.5">
                {exams.map((e) => (
                  <li key={e.title} className="flex items-center justify-between rounded-xl border border-border bg-background/50 p-3.5">
                    <div>
                      <p className="text-sm font-medium">{e.title}</p>
                      <p className="text-xs text-muted-foreground">Score {e.score} · Grade {e.grade}</p>
                    </div>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", e.status === "Passed" ? "bg-success/12 text-success" : "bg-muted text-muted-foreground")}>
                      {e.status}
                    </span>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="edit">
              <EditStudentTab key={student.id} student={student} onEdit={onEdit} onCredentials={onCredentials} courses={courses} />
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
    <DiscountDialog open={discountOpen} onOpenChange={setDiscountOpen} student={student} onApply={onDiscount} />
    </>
  );
}

function InstallmentsPanel({
  student,
  onInstallments,
}: {
  student: StudentRecord;
  onInstallments: (id: string, installments: Installment[], feesPaid?: number) => void;
}) {
  const plan = student.installments ?? [];
  const due = Math.max(0, student.feesTotal - student.feesPaid);
  const [count, setCount] = React.useState(3);
  const [intervalDays, setIntervalDays] = React.useState(30);
  const [startDate, setStartDate] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [busy, setBusy] = React.useState<string>("");
  const [error, setError] = React.useState("");

  const api = async (method: string, body?: unknown) => {
    const res = await fetch(`/api/admin/students/${encodeURIComponent(student.id)}/installments`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    return res.json().catch(() => ({ ok: false, message: "Request failed." }));
  };

  const generate = async () => {
    setError("");
    setBusy("generate");
    const r = await api("POST", { count, intervalDays, startDate });
    setBusy("");
    if (r.ok) onInstallments(student.id, r.installments);
    else setError(r.message || "Could not create plan.");
  };

  const markPaid = async (id: string) => {
    setError("");
    setBusy(id);
    const r = await api("PATCH", { installmentId: id, method: "Cash" });
    setBusy("");
    if (r.ok) onInstallments(student.id, r.installments, r.feesPaid);
    else setError(r.message || "Could not record payment.");
  };

  const clear = async () => {
    setError("");
    setBusy("clear");
    const r = await api("DELETE");
    setBusy("");
    if (r.ok) onInstallments(student.id, []);
    else setError(r.message || "Could not clear plan.");
  };

  return (
    <div className="rounded-xl border border-border bg-background/50 p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <CalendarClock className="size-4 text-primary" /> Installment plan
        </span>
        {plan.length > 0 && (
          <button onClick={clear} disabled={!!busy} className="text-xs text-muted-foreground transition-colors hover:text-destructive">
            {busy === "clear" ? "Clearing…" : "Clear plan"}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-destructive">
          <AlertCircle className="size-3.5" /> {error}
        </p>
      )}

      {plan.length === 0 ? (
        due <= 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No outstanding balance to schedule.</p>
        ) : (
          <div className="mt-3 space-y-3">
            <p className="text-xs text-muted-foreground">
              Split the outstanding <span className="font-medium text-foreground">{formatINR(due)}</span> into equal installments.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="text-[0.65rem] text-muted-foreground">Count</span>
                <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="h-9 w-full rounded-lg border border-input bg-background px-2 text-sm">
                  {[2, 3, 4, 6, 12].map((n) => (
                    <option key={n} value={n}>{n}×</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[0.65rem] text-muted-foreground">Every (days)</span>
                <select value={intervalDays} onChange={(e) => setIntervalDays(Number(e.target.value))} className="h-9 w-full rounded-lg border border-input bg-background px-2 text-sm">
                  {[15, 30, 45, 60, 90].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[0.65rem] text-muted-foreground">First due</span>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-9 px-2 text-sm" />
              </label>
            </div>
            <Button variant="gradient" size="sm" className="w-full" onClick={generate} disabled={!!busy}>
              {busy === "generate" ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
              Create {count}-part plan
            </Button>
          </div>
        )
      ) : (
        <ul className="mt-3 space-y-2">
          {plan.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{p.label}</p>
                <p className="text-xs text-muted-foreground">
                  {p.status === "paid" ? `Paid ${p.paidDate}` : `Due ${p.dueDate || "—"}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="tabular-nums font-medium">{formatINR(p.amount)}</span>
                {p.status === "paid" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-xs font-medium text-success">
                    <CheckCircle2 className="size-3" /> Paid
                  </span>
                ) : (
                  <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => markPaid(p.id)} disabled={!!busy}>
                    {busy === p.id ? <Loader2 className="size-3.5 animate-spin" /> : "Mark paid"}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DiscountDialog({
  open,
  onOpenChange,
  student,
  onApply,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  student: StudentRecord;
  onApply: (id: string, amount: number) => Promise<{ ok: boolean; message?: string }>;
}) {
  const [mode, setMode] = React.useState<"amount" | "percent">("amount");
  const [value, setValue] = React.useState("");
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setMode("amount");
      setValue("");
      setNote("");
      setError("");
    }
  }, [open]);

  const num = Number(value) || 0;
  const amount = mode === "percent" ? Math.round((student.feesTotal * num) / 100) : Math.round(num);
  const newTotal = Math.max(0, student.feesTotal - amount);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return setError("Enter a discount amount.");
    if (amount > student.feesTotal) return setError("Discount can't exceed the current fee total.");
    setBusy(true);
    setError("");
    const res = await onApply(student.id, amount);
    setBusy(false);
    if (res.ok) onOpenChange(false);
    else setError(res.message || "Couldn't apply the discount.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Give discount</DialogTitle>
          <DialogDescription>Reduce {student.name}'s course fee. Records a discount transaction.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex items-center gap-1 rounded-xl border border-input bg-background/60 p-1">
            {(["amount", "percent"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "relative flex-1 rounded-lg py-2 text-sm font-medium transition-colors cursor-pointer",
                  mode === m ? "text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {mode === m && <motion.span layoutId="discount-mode" className="absolute inset-0 -z-10 rounded-lg bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {m === "amount" ? "By amount (₹)" : "By percent (%)"}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <Label htmlFor="disc-value">{mode === "amount" ? "Discount amount (₹)" : "Discount percent (%)"}</Label>
            <Input id="disc-value" type="number" min="0" value={value} onChange={(e) => setValue(e.target.value)} placeholder={mode === "amount" ? "e.g. 5000" : "e.g. 10"} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="disc-note">Reason (optional)</Label>
            <Input id="disc-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Early-bird, sibling discount" />
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Discount</span>
              <span className="font-semibold tabular-nums text-success">−{formatINR(amount)}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between border-t border-border pt-1.5">
              <span className="text-muted-foreground">New fee total</span>
              <span className="font-semibold tabular-nums">{formatINR(student.feesTotal)} → {formatINR(newTotal)}</span>
            </div>
          </div>

          {error && <p className="flex items-center gap-1.5 text-sm font-medium text-destructive"><AlertCircle className="size-4" /> {error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient" disabled={busy || amount <= 0}>
              {busy ? <><Loader2 className="size-4 animate-spin" /> Applying…</> : <><Percent className="size-4" /> Apply discount</>}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

const editSelectCls =
  "h-10 w-full appearance-none rounded-lg border border-input bg-background/60 px-3 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";

function EditStudentTab({
  student,
  onEdit,
  onCredentials,
  courses,
}: {
  student: StudentRecord;
  onEdit: (id: string, fields: Partial<StudentRecord>) => Promise<{ ok: boolean; message?: string }>;
  onCredentials: (id: string, payload: { email?: string; password?: string }) => Promise<{ ok: boolean; message?: string }>;
  courses: CourseOption[];
}) {
  const [form, setForm] = React.useState({
    name: student.name,
    phone: student.phone === "—" ? "" : student.phone,
    city: student.city === "—" ? "" : student.city,
    course: student.course,
    batch: student.batch,
    feesTotal: String(student.feesTotal),
    feesPaid: String(student.feesPaid),
    attendance: String(student.attendance),
  });
  const [pState, setPState] = React.useState<"idle" | "saving" | "ok" | "err">("idle");
  const [pMsg, setPMsg] = React.useState("");
  const field = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const batchOpts = batchesForCourseTitle(form.course);
  const onCourse = (v: string) => {
    const opts = batchesForCourseTitle(v);
    setForm((f) => ({ ...f, course: v, batch: opts[0]?.id ?? f.batch }));
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPState("saving");
    const res = await onEdit(student.id, {
      name: form.name.trim(),
      phone: form.phone.trim() || "—",
      city: form.city.trim() || "—",
      course: form.course,
      batch: form.batch,
      feesTotal: Number(form.feesTotal) || 0,
      feesPaid: Number(form.feesPaid) || 0,
      attendance: Math.max(0, Math.min(100, Number(form.attendance) || 0)),
    });
    if (res.ok) {
      setPState("ok");
      setPMsg("Profile updated.");
      setTimeout(() => setPState("idle"), 2500);
    } else {
      setPState("err");
      setPMsg(res.message || "Couldn't save profile.");
    }
  };

  const [cred, setCred] = React.useState({ email: student.email, password: "" });
  const [cState, setCState] = React.useState<"idle" | "saving" | "ok" | "err">("idle");
  const [cMsg, setCMsg] = React.useState("");
  const saveCred = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailChanged = cred.email.trim().toLowerCase() !== student.email.toLowerCase();
    if (!emailChanged && !cred.password) {
      setCState("err");
      setCMsg("Change the email or set a new password.");
      return;
    }
    if (cred.password && cred.password.length < 8) {
      setCState("err");
      setCMsg("Password must be at least 8 characters.");
      return;
    }
    setCState("saving");
    const res = await onCredentials(student.id, {
      email: emailChanged ? cred.email.trim() : undefined,
      password: cred.password || undefined,
    });
    if (res.ok) {
      setCState("ok");
      setCMsg("Login updated.");
      setCred((c) => ({ ...c, password: "" }));
      setTimeout(() => setCState("idle"), 2500);
    } else {
      setCState("err");
      setCMsg(res.message || "Couldn't update login.");
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={saveProfile} className="space-y-4 rounded-xl border border-border bg-background/50 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold"><Pencil className="size-4 text-primary" /> Profile</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <EditField label="Full name"><Input value={form.name} onChange={(e) => field("name", e.target.value)} className="h-10" /></EditField>
          <EditField label="Phone"><Input value={form.phone} onChange={(e) => field("phone", e.target.value)} className="h-10" /></EditField>
          <EditField label="City"><Input value={form.city} onChange={(e) => field("city", e.target.value)} className="h-10" /></EditField>
          <EditField label="Attendance %"><Input type="number" min="0" max="100" value={form.attendance} onChange={(e) => field("attendance", e.target.value)} className="h-10" /></EditField>
          <EditField label="Course">
            <select value={form.course} onChange={(e) => onCourse(e.target.value)} className={editSelectCls}>
              {courses.map((c) => <option key={c.slug} value={c.title}>{c.title}</option>)}
            </select>
          </EditField>
          <EditField label="Batch">
            <select value={form.batch} onChange={(e) => field("batch", e.target.value)} className={editSelectCls}>
              {batchOpts.length ? batchOpts.map((b) => <option key={b.id} value={b.id}>{b.shift}</option>) : <option value={form.batch}>{form.batch}</option>}
            </select>
          </EditField>
          <EditField label="Fees total (₹)"><Input type="number" value={form.feesTotal} onChange={(e) => field("feesTotal", e.target.value)} className="h-10" /></EditField>
          <EditField label="Fees paid (₹)"><Input type="number" value={form.feesPaid} onChange={(e) => field("feesPaid", e.target.value)} className="h-10" /></EditField>
        </div>
        <div className="flex items-center gap-3">
          <Button type="submit" variant="gradient" size="sm" disabled={pState === "saving"}>
            {pState === "saving" ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : <><Save className="size-4" /> Save profile</>}
          </Button>
          {pState === "ok" && <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success"><CheckCircle2 className="size-4" /> {pMsg}</span>}
          {pState === "err" && <span className="text-sm font-medium text-destructive">{pMsg}</span>}
        </div>
      </form>

      <form onSubmit={saveCred} className="space-y-4 rounded-xl border border-border bg-background/50 p-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold"><KeyRound className="size-4 text-primary" /> Login credentials</p>
          <p className="mt-1 text-xs text-muted-foreground">Override the student's login. Setting a password (re)creates or resets their account; leave it blank to only change the email.</p>
        </div>
        <EditField label="Login email"><Input type="email" value={cred.email} onChange={(e) => setCred({ ...cred, email: e.target.value })} className="h-10" /></EditField>
        <EditField label="New password"><Input type="password" value={cred.password} onChange={(e) => setCred({ ...cred, password: e.target.value })} placeholder="Leave blank to keep current" className="h-10" /></EditField>
        <div className="flex items-center gap-3">
          <Button type="submit" variant="outline" size="sm" disabled={cState === "saving"}>
            {cState === "saving" ? <><Loader2 className="size-4 animate-spin" /> Updating…</> : <><KeyRound className="size-4" /> Update login</>}
          </Button>
          {cState === "ok" && <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success"><CheckCircle2 className="size-4" /> {cMsg}</span>}
          {cState === "err" && <span className="text-sm font-medium text-destructive">{cMsg}</span>}
        </div>
      </form>
    </div>
  );
}

function AddStudentDialog({
  open,
  onOpenChange,
  onAdd,
  courses,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAdd: (s: StudentRecord, password?: string) => void;
  courses: CourseOption[];
}) {
  const firstCourse = courses[0] ?? { slug: "", title: "", fees: 0, stream: "" };
  const blank = () => ({
    name: "",
    email: "",
    phone: "",
    city: "",
    course: firstCourse.title,
    batch: batchesForCourseTitle(firstCourse.title)[0]?.id ?? "Unassigned",
    feesTotal: String(firstCourse.fees ?? 50000),
    discount: "0",
    feesPaid: "0",
    createLogin: false,
    password: "",
  });
  const [form, setForm] = React.useState(blank);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setForm(blank());
      setError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const batchOpts = batchesForCourseTitle(form.course);
  const onCourse = (title: string) => {
    const meta = courses.find((c) => c.title === title);
    const opts = batchesForCourseTitle(title);
    setForm((f) => ({ ...f, course: title, batch: opts[0]?.id ?? "Unassigned", feesTotal: String(meta?.fees ?? f.feesTotal) }));
  };

  const netTotal = Math.max(0, (Number(form.feesTotal) || 0) - (Number(form.discount) || 0));
  const initialPaid = Math.min(netTotal, Number(form.feesPaid) || 0);
  const balance = netTotal - initialPaid;

  const selectCls =
    "h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (form.createLogin && form.password.trim().length < 8) {
      setError("A login password must be at least 8 characters.");
      return;
    }
    onAdd(
      {
        id: `STU-${Math.floor(1000 + Math.random() * 8999)}`,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || "—",
        city: form.city.trim() || "—",
        course: form.course,
        batch: form.batch,
        status: "active",
        joined: "Today",
        feesTotal: netTotal,
        feesPaid: initialPaid,
        attendance: 100,
        courses: [form.course],
      },
      form.createLogin ? form.password.trim() : undefined,
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New enrolment</DialogTitle>
          <DialogDescription>Admit a student, assign a batch and set their fee plan.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sname">Full name</Label>
              <Input id="sname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ananya Mishra" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="semail">Email</Label>
              <Input id="semail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sphone">Phone</Label>
              <Input id="sphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit number" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scity">City</Label>
              <Input id="scity" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Bhilai" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="scourse">Course</Label>
              <select id="scourse" value={form.course} onChange={(e) => onCourse(e.target.value)} className={selectCls}>
                {courses.map((c) => (
                  <option key={c.slug} value={c.title}>{c.title}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sbatch">Batch</Label>
              <select id="sbatch" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className={selectCls}>
                {batchOpts.length === 0 && <option value="Unassigned">Unassigned</option>}
                {batchOpts.map((b) => (
                  <option key={b.id} value={b.id}>{b.shift} · {b.time}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Fee plan */}
          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fee plan</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="sfees">Course fee (₹)</Label>
                <Input id="sfees" type="number" min={0} value={form.feesTotal} onChange={(e) => setForm({ ...form, feesTotal: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sdisc">Discount (₹)</Label>
                <Input id="sdisc" type="number" min={0} value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="spaid">Paid now (₹)</Label>
                <Input id="spaid" type="number" min={0} value={form.feesPaid} onChange={(e) => setForm({ ...form, feesPaid: e.target.value })} />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm">
              <span className="text-muted-foreground">Net payable: <span className="font-semibold text-foreground tabular-nums">{formatINR(netTotal)}</span></span>
              <span className="text-muted-foreground">Balance after admission: <span className={cn("font-semibold tabular-nums", balance > 0 ? "text-warning" : "text-success")}>{formatINR(balance)}</span></span>
            </div>
          </div>

          {/* Optional login */}
          <div className="rounded-xl border border-border p-4">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.createLogin}
                onChange={(e) => setForm({ ...form, createLogin: e.target.checked })}
                className="size-4 rounded border-input accent-primary"
              />
              <span className="text-sm font-medium">Create a student login now</span>
            </label>
            {form.createLogin && (
              <div className="mt-3 space-y-2">
                <Label htmlFor="spass">Temporary password</Label>
                <Input id="spass" type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="min. 8 characters" />
                <p className="text-xs text-muted-foreground">They sign in with <span className="font-medium">{form.email || "their email"}</span> and this password.</p>
              </div>
            )}
          </div>

          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">
              <CheckCircle2 className="size-4" /> Enrol student
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface ParsedRow {
  name: string;
  email: string;
  phone: string;
  city: string;
  course: string;
  valid: boolean;
}

const SAMPLE_CSV = `name,email,phone,city,course
Ritika Sahoo,ritika.sahoo@email.com,9876500011,Bhilai,Full-Stack Web Development
Abhijit Mohanty,abhijit.m@email.com,9876500012,Cuttack,UI/UX & Product Design
Sneha Das,sneha.das@email.com,9876500013,Puri,Digital Marketing & Growth
Invalid Row,not-an-email,,,`;

function parseCsv(text: string): ParsedRow[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const first = lines[0].toLowerCase();
  const hasHeader = first.includes("name") && first.includes("email");
  const dataLines = hasHeader ? lines.slice(1) : lines;
  return dataLines.map((line) => {
    const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const [name = "", email = "", phone = "", city = "", course = ""] = cols;
    return { name, email, phone, city, course, valid: name.length >= 2 && isEmail(email) };
  });
}

function ImportStudentsDialog({
  open,
  onOpenChange,
  onImport,
  courses,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onImport: (rows: StudentRecord[]) => void;
  courses: CourseOption[];
}) {
  const [text, setText] = React.useState("");
  const fileRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) setText("");
  }, [open]);

  const rows = React.useMemo(() => parseCsv(text), [text]);
  const validRows = rows.filter((r) => r.valid);
  const invalidCount = rows.length - validRows.length;

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setText(String(reader.result ?? ""));
    reader.readAsText(file);
  };

  const doImport = () => {
    const records: StudentRecord[] = validRows.map((r) => {
      const courseMeta = courses.find((c) => c.title.toLowerCase() === r.course.toLowerCase());
      const course = courseMeta?.title ?? r.course ?? courses[0].title;
      return {
        id: `STU-${Math.floor(1000 + Math.random() * 8999)}`,
        name: r.name,
        email: r.email,
        phone: r.phone || "—",
        city: r.city || "—",
        course,
        batch: "Unassigned",
        status: "active",
        joined: "Today",
        feesTotal: courseMeta?.fees ?? 50000,
        feesPaid: 0,
        attendance: 100,
        courses: [course],
      };
    });
    onImport(records);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import students</DialogTitle>
          <DialogDescription>
            Paste or upload a CSV with columns: <span className="font-mono text-xs">name, email, phone, city, course</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={onFile} className="hidden" />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <UploadCloud className="size-4" /> Upload CSV
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setText(SAMPLE_CSV)}>
              <FileSpreadsheet className="size-4" /> Paste sample
            </Button>
            {text && (
              <Button type="button" variant="ghost" size="sm" className="ml-auto text-muted-foreground" onClick={() => setText("")}>
                Clear
              </Button>
            )}
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"name,email,phone,city,course\nAnanya Mishra,ananya@email.com,9876543210,Bhilai,Full-Stack Web Development"}
            spellCheck={false}
            className="h-32 w-full resize-none rounded-xl border border-input bg-background/60 p-3.5 font-mono text-xs leading-relaxed focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
          />

          {rows.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-border">
              <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5 text-sm">
                <span className="font-medium">Preview</span>
                <span className="flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-success">
                    <CheckCircle2 className="size-3.5" /> {validRows.length} ready
                  </span>
                  {invalidCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-destructive">
                      <AlertCircle className="size-3.5" /> {invalidCount} skipped
                    </span>
                  )}
                </span>
              </div>
              <div className="max-h-48 overflow-y-auto">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-border">
                    {rows.map((r, i) => (
                      <tr key={i} className={cn("transition-colors", !r.valid && "bg-destructive/5")}>
                        <td className="w-8 px-3 py-2 text-center">
                          {r.valid ? (
                            <CheckCircle2 className="mx-auto size-4 text-success" />
                          ) : (
                            <AlertCircle className="mx-auto size-4 text-destructive" />
                          )}
                        </td>
                        <td className="px-2 py-2 font-medium">{r.name || <span className="text-destructive">missing name</span>}</td>
                        <td className="px-2 py-2 text-muted-foreground">
                          {r.email ? (
                            <span className={cn(!isEmail(r.email) && "text-destructive")}>{r.email}</span>
                          ) : (
                            <span className="text-destructive">missing email</span>
                          )}
                        </td>
                        <td className="hidden px-2 py-2 text-muted-foreground sm:table-cell">{r.course || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" variant="gradient" disabled={!validRows.length} onClick={doImport}>
            <Upload className="size-4" /> Import {validRows.length || ""} student{validRows.length === 1 ? "" : "s"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
