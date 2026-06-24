"use client";

import * as React from "react";
import { useQueryParamInit } from "@/lib/use-query-param";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  BookOpen,
  Clock,
  Eye,
  EyeOff,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  adminCourses as seed,
  courseCategoryOptions,
  courseStatusMeta,
  type AdminCourse,
  type CourseStatus,
} from "@/data/admin-courses";
import { fetchCourses, saveCourse, setCourseStatus, deleteCourse } from "@/lib/api/courses";
import { Skeleton } from "@/components/ui/skeleton";
import { formatINR, formatNumber, cn } from "@/lib/utils";

export function CoursesManager() {
  const [data, setData] = React.useState<AdminCourse[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  useQueryParamInit(setQuery);
  const [filter, setFilter] = React.useState<CourseStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminCourse | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchCourses()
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
    const mQuery = !q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    return mStatus && mQuery;
  });

  const stats = [
    { label: "Total courses", value: String(data.length), tone: "text-foreground" },
    { label: "Published", value: String(data.filter((c) => c.status === "published").length), tone: "text-success" },
    { label: "Drafts", value: String(data.filter((c) => c.status === "draft").length), tone: "text-warning" },
    { label: "Total enrollments", value: formatNumber(data.reduce((s, c) => s + c.enrollments, 0), { compact: true }), tone: "text-primary" },
  ];

  const setStatus = (id: string, status: CourseStatus) => {
    setData((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    void setCourseStatus(id, status);
  };
  const remove = (id: string) => {
    setData((prev) => prev.filter((c) => c.id !== id));
    void deleteCourse(id);
  };

  const save = (course: AdminCourse) => {
    const isNew = !data.some((c) => c.id === course.id);
    setData((prev) => (isNew ? [course, ...prev] : prev.map((c) => (c.id === course.id ? course : c))));
    setDialogOpen(false);
    setEditing(null);
    void saveCourse(course, isNew);
  };

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (c: AdminCourse) => {
    setEditing(c);
    setDialogOpen(true);
  };

  const filters: Array<{ key: CourseStatus | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "published", label: "Published" },
    { key: "draft", label: "Drafts" },
    { key: "archived", label: "Archived" },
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
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses…" className="pl-10" aria-label="Search courses" />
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
                  className={cn(
                    "relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                    active ? "text-white" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span layoutId="course-mgr-filter" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  )}
                  {f.label}
                </button>
              );
            })}
          </div>
          <Button variant="gradient" className="shrink-0" onClick={openCreate}>
            <Plus className="size-4" /> Create course
          </Button>
        </div>
      </div>

      <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={`sk-${i}`} className="card-surface overflow-hidden">
              <Skeleton className="aspect-[16/10] rounded-b-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-32" />
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-8 w-16 rounded-lg" />
                </div>
              </div>
            </div>
          ))
        ) : (
        <AnimatePresence mode="popLayout">
          {filtered.map((c) => {
            const meta = courseStatusMeta[c.status];
            return (
              <motion.article
                key={c.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={c.thumbnail} alt={c.title} fill sizes="(max-width:768px) 100vw, 33vw" className={cn("object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105", c.status === "archived" && "grayscale")} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className={cn("absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-medium backdrop-blur", meta.badge)}>{meta.label}</span>
                  <div className="absolute right-2 top-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button aria-label={`Actions for ${c.title}`} className="inline-flex size-8 items-center justify-center rounded-lg bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60 cursor-pointer">
                          <MoreHorizontal className="size-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(c)}>
                          <Pencil /> Edit
                        </DropdownMenuItem>
                        {c.status !== "published" ? (
                          <DropdownMenuItem onClick={() => setStatus(c.id, "published")}>
                            <Eye /> Publish
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => setStatus(c.id, "draft")}>
                            <EyeOff /> Unpublish
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => setStatus(c.id, "archived")}>
                          <Archive /> Archive
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem destructive onClick={() => remove(c.id)}>
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-medium text-primary">{c.category}</p>
                  <h3 className="mt-1 font-display text-base font-semibold leading-snug tracking-tight">{c.title}</h3>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" /> {c.durationMonths} months
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5" /> {formatNumber(c.enrollments, { compact: true })} enrolled
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <span className="font-display text-lg font-bold tabular-nums">{formatINR(c.fees)}</span>
                    <Button variant="outline" size="sm" onClick={() => openEdit(c)}>
                      <Pencil className="size-4" /> Edit
                    </Button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
        )}
      </motion.div>

      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <BookOpen className="size-9 text-muted-foreground/40" />
          <p className="mt-3 font-medium">No courses found</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different filter or create a new course.</p>
        </div>
      )}

      <CourseDialog open={dialogOpen} onOpenChange={setDialogOpen} course={editing} onSave={save} />
    </div>
  );
}

function CourseDialog({
  open,
  onOpenChange,
  course,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  course: AdminCourse | null;
  onSave: (c: AdminCourse) => void;
}) {
  const blank = { title: "", category: courseCategoryOptions[0], fees: "", durationMonths: "", description: "" };
  const [form, setForm] = React.useState(blank);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setForm(
        course
          ? { title: course.title, category: course.category, fees: String(course.fees), durationMonths: String(course.durationMonths), description: "" }
          : blank,
      );
      setError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, course]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Course title is required.");
      return;
    }
    onSave({
      id: course?.id ?? form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      title: form.title.trim(),
      category: form.category,
      thumbnail: course?.thumbnail ?? "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
      fees: Number(form.fees) || 0,
      durationMonths: Number(form.durationMonths) || 1,
      enrollments: course?.enrollments ?? 0,
      status: course?.status ?? "draft",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{course ? "Edit course" : "Create a course"}</DialogTitle>
          <DialogDescription>
            {course ? "Update the course details below." : "New courses are saved as a draft until you publish them."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ctitle">Course title</Label>
            <Input id="ctitle" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Full-Stack Web Development" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2 sm:col-span-1">
              <Label htmlFor="ccat">Category</Label>
              <select
                id="ccat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
              >
                {courseCategoryOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cfees">Fees (₹)</Label>
              <Input id="cfees" type="number" value={form.fees} onChange={(e) => setForm({ ...form, fees: e.target.value })} placeholder="64000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cdur">Duration (months)</Label>
              <Input id="cdur" type="number" value={form.durationMonths} onChange={(e) => setForm({ ...form, durationMonths: e.target.value })} placeholder="6" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="cdesc">Description</Label>
            <Textarea id="cdesc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What will students learn?" className="min-h-[80px]" />
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">{course ? "Save changes" : "Create course"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
