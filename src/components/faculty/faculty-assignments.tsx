"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ClipboardList, Eye, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { batches, facultyAssignments, facultyClasses, type FacultyAssignment } from "@/data/faculty";
import { cn } from "@/lib/utils";

const statusMeta: Record<FacultyAssignment["status"], { label: string; cls: string }> = {
  open: { label: "Open", cls: "bg-info/12 text-info" },
  grading: { label: "Grading", cls: "bg-warning/15 text-warning" },
  closed: { label: "Closed", cls: "bg-muted text-muted-foreground" },
};

const courses = [...new Set(facultyClasses.map((c) => c.course))];

function batchSize(label: string) {
  return facultyClasses.find((c) => c.batch === label)?.students ?? 10;
}

export function FacultyAssignments() {
  const [items, setItems] = React.useState<FacultyAssignment[]>(facultyAssignments);
  const [open, setOpen] = React.useState(false);

  const add = (a: FacultyAssignment) => {
    setItems((prev) => [a, ...prev]);
    setOpen(false);
  };

  const stats = [
    { label: "Assignments", value: items.length },
    { label: "Open", value: items.filter((a) => a.status === "open").length },
    { label: "Awaiting grading", value: items.filter((a) => a.status === "grading").length },
    { label: "Submissions", value: items.reduce((s, a) => s + a.submissions, 0) },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card-surface p-5">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-1 font-display text-2xl font-bold tracking-tight tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold tracking-tight">All assignments</h2>
        <Button variant="gradient" onClick={() => setOpen(true)}>
          <Plus className="size-4" /> Create assignment
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AnimatePresence initial={false}>
          {items.map((a) => {
            const meta = statusMeta[a.status];
            const pct = Math.round((a.submissions / a.total) * 100);
            return (
              <motion.div
                key={a.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="card-surface flex flex-col p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold tracking-tight">{a.title}</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {a.course} · <span className="font-medium">{a.batch}</span>
                    </p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold", meta.cls)}>{meta.label}</span>
                </div>

                <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Due · <span className="font-medium text-foreground">{a.dueDate}</span></span>
                  <span>{a.points} pts</span>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Submissions</span>
                    <span className="font-semibold tabular-nums">{a.submissions}/{a.total}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", pct === 100 ? "bg-success" : "bg-gradient-brand")}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex justify-end border-t border-border pt-4">
                  <Button variant="outline" size="sm">
                    <Eye className="size-4" /> {a.status === "grading" ? "Grade submissions" : "View submissions"}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <CreateDialog open={open} onOpenChange={setOpen} onAdd={add} />
    </div>
  );
}

function CreateDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAdd: (a: FacultyAssignment) => void;
}) {
  const [form, setForm] = React.useState({ title: "", course: courses[0], batch: batches[0].label, due: "", points: "100" });
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setForm({ title: "", course: courses[0], batch: batches[0].label, due: "", points: "100" });
      setError("");
    }
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 3) return setError("Give the assignment a clear title.");
    if (!form.due) return setError("Pick a due date.");
    onAdd({
      id: `as-${Math.random().toString(36).slice(2, 7)}`,
      title: form.title.trim(),
      course: form.course,
      batch: form.batch,
      dueDate: new Date(form.due).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      points: Number(form.points) || 100,
      submissions: 0,
      total: batchSize(form.batch),
      status: "open",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create assignment</DialogTitle>
          <DialogDescription>Set a task for one of your batches.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="as-title">Title</Label>
            <Input id="as-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Assignment 5 · Neural Networks" />
          </div>

          <div className="space-y-2">
            <Label>Course</Label>
            <div className="flex flex-wrap gap-2">
              {courses.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, course: c })}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                    form.course === c ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Batch</Label>
            <div className="flex flex-wrap gap-2">
              {batches.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setForm({ ...form, batch: b.label })}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                    form.batch === b.label ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="as-due">Due date</Label>
              <Input id="as-due" type="date" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="as-points">Points</Label>
              <Input id="as-points" type="number" min="1" value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} />
            </div>
          </div>

          {error && <p className="text-sm font-medium text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">
              <ClipboardList className="size-4" /> Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
