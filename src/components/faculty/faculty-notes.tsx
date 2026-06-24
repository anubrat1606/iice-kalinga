"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  ExternalLink,
  FileText,
  FileType2,
  FileUp,
  Presentation,
  Trash2,
  UploadCloud,
  Video,
} from "lucide-react";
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
import { facultyClasses, facultyResources, type FacultyResource } from "@/data/faculty";
import { cn } from "@/lib/utils";

const typeMeta: Record<string, { icon: React.ComponentType<{ className?: string }>; cls: string }> = {
  PDF: { icon: FileText, cls: "bg-rose-500/10 text-rose-500" },
  PPT: { icon: Presentation, cls: "bg-amber-500/10 text-amber-500" },
  DOCX: { icon: FileType2, cls: "bg-info/10 text-info" },
  Video: { icon: Video, cls: "bg-violet-500/10 text-violet-500" },
  Link: { icon: ExternalLink, cls: "bg-emerald-500/10 text-emerald-500" },
};

const types: FacultyResource["type"][] = ["PDF", "PPT", "DOCX", "Video", "Link"];
const courses = [...new Set(facultyClasses.map((c) => c.course))];

export function FacultyNotes() {
  const [items, setItems] = React.useState<FacultyResource[]>(facultyResources);
  const [open, setOpen] = React.useState(false);

  const add = (r: FacultyResource) => {
    setItems((prev) => [r, ...prev]);
    setOpen(false);
  };
  const remove = (id: string) => setItems((prev) => prev.filter((r) => r.id !== id));

  const totalDownloads = items.reduce((s, r) => s + r.downloads, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span><span className="font-semibold text-foreground tabular-nums">{items.length}</span> resources</span>
          <span className="text-border">·</span>
          <span><span className="font-semibold text-foreground tabular-nums">{totalDownloads}</span> downloads</span>
        </div>
        <Button variant="gradient" onClick={() => setOpen(true)}>
          <FileUp className="size-4" /> Upload resource
        </Button>
      </div>

      <div className="card-surface overflow-hidden">
        <ul className="divide-y divide-border">
          <AnimatePresence initial={false}>
            {items.map((r) => {
              const meta = typeMeta[r.type] ?? typeMeta.PDF;
              const isLink = r.type === "Link";
              return (
                <motion.li
                  key={r.id}
                  layout
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-accent/40"
                >
                  <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl", meta.cls)}>
                    <meta.icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{r.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {r.course} · {r.type} · {r.size} · {r.uploadedAt}
                    </p>
                  </div>
                  <span className="hidden shrink-0 items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex">
                    <Download className="size-3.5" /> {r.downloads}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(r.id)}
                    aria-label={`Delete ${r.name}`}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                  >
                    {isLink ? <ExternalLink className="size-4" /> : <Trash2 className="size-4" />}
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {!items.length && (
          <div className="flex flex-col items-center gap-2 py-14 text-center text-muted-foreground">
            <UploadCloud className="size-7" />
            <p className="text-sm">No resources yet. Upload your first one.</p>
          </div>
        )}
      </div>

      <UploadDialog open={open} onOpenChange={setOpen} onAdd={add} />
    </div>
  );
}

function UploadDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAdd: (r: FacultyResource) => void;
}) {
  const [name, setName] = React.useState("");
  const [course, setCourse] = React.useState(courses[0]);
  const [type, setType] = React.useState<FacultyResource["type"]>("PDF");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setName("");
      setCourse(courses[0]);
      setType("PDF");
      setError("");
    }
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError("Give the resource a clear title (3+ characters).");
      return;
    }
    onAdd({
      id: `rs-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      type,
      size: type === "Link" ? "Link" : type === "Video" ? "—" : "1.0 MB",
      course,
      uploadedAt: "Just now",
      downloads: 0,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload resource</DialogTitle>
          <DialogDescription>Share notes, slides or links with your students.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5">
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 py-7 text-center">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UploadCloud className="size-5" />
            </span>
            <p className="text-sm font-medium">Drag & drop a file, or click to browse</p>
            <p className="text-xs text-muted-foreground">PDF, PPT, DOCX, video — up to 50 MB</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rs-name">Title</Label>
            <Input id="rs-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Decision Trees — Lecture Notes" />
          </div>

          <div className="space-y-2">
            <Label>Course</Label>
            <div className="flex flex-wrap gap-2">
              {courses.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCourse(c)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                    course === c ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Type</Label>
            <div className="flex flex-wrap gap-2">
              {types.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                    type === t ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm font-medium text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">
              <FileUp className="size-4" /> Upload
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
