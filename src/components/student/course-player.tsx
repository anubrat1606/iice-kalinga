"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
  FileText,
  HelpCircle,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LessonType, Module } from "@/data/student";
import { cn } from "@/lib/utils";

const typeMeta: Record<LessonType, { icon: React.ComponentType<{ className?: string }>; label: string }> = {
  video: { icon: Play, label: "Video lesson" },
  reading: { icon: FileText, label: "Reading" },
  resource: { icon: Download, label: "Resource" },
  quiz: { icon: HelpCircle, label: "Assessment" },
};

interface FlatLesson {
  id: string;
  title: string;
  type: LessonType;
  duration: string;
  moduleTitle: string;
}

export function CoursePlayer({ modules }: { modules: Module[] }) {
  const flat = React.useMemo<FlatLesson[]>(
    () =>
      modules.flatMap((m) =>
        m.lessons.map((l) => ({ id: l.id, title: l.title, type: l.type, duration: l.duration, moduleTitle: m.title })),
      ),
    [modules],
  );

  const [done, setDone] = React.useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    modules.forEach((m) => m.lessons.forEach((l) => (init[l.id] = l.completed)));
    return init;
  });

  const firstIncomplete = flat.find((l) => !done[l.id])?.id ?? flat[0]?.id;
  const [activeId, setActiveId] = React.useState(firstIncomplete);

  const active = flat.find((l) => l.id === activeId) ?? flat[0];
  const total = flat.length;
  const completed = flat.filter((l) => done[l.id]).length;
  const progress = Math.round((completed / total) * 100);
  const activeIndex = flat.findIndex((l) => l.id === active.id);
  const next = flat[activeIndex + 1];

  const toggle = (id: string) => setDone((d) => ({ ...d, [id]: !d[id] }));

  const ActiveIcon = typeMeta[active.type].icon;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      {/* Viewer */}
      <div className="space-y-4">
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-brand-900 via-primary/30 to-fuchsia-900 shadow-soft">
          <div className="absolute inset-0 bg-grid-dark opacity-30" />
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white"
            >
              <button className="group inline-flex size-16 items-center justify-center rounded-full bg-white/15 backdrop-blur-xl transition-transform hover:scale-110 cursor-pointer">
                <ActiveIcon className="size-7" />
              </button>
              <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-medium backdrop-blur">
                {typeMeta[active.type].label} · {active.duration}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="card-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-primary">{active.moduleTitle}</p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight">{active.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Work through this {typeMeta[active.type].label.toLowerCase()} at your own pace. Mark it complete to
            update your progress and unlock what's next.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button variant={done[active.id] ? "secondary" : "gradient"} onClick={() => toggle(active.id)}>
              {done[active.id] ? (
                <>
                  <CheckCircle2 className="size-4" /> Completed
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4" /> Mark as complete
                </>
              )}
            </Button>
            {next && (
              <Button variant="outline" onClick={() => setActiveId(next.id)}>
                Next lesson <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Curriculum */}
      <div className="card-surface flex flex-col overflow-hidden">
        <div className="border-b border-border p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold tracking-tight">Course content</h3>
            <span className="text-sm font-semibold tabular-nums text-primary">{progress}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full bg-gradient-brand"
              initial={false}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {completed} of {total} lessons complete
          </p>
        </div>

        <div className="max-h-[32rem] flex-1 space-y-5 overflow-y-auto p-5">
          {modules.map((m) => (
            <div key={m.id}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{m.title}</p>
              <ul className="space-y-1">
                {m.lessons.map((l) => {
                  const Icon = typeMeta[l.type].icon;
                  const isActive = l.id === active.id;
                  const isDone = done[l.id];
                  return (
                    <li key={l.id}>
                      <div
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                          isActive ? "bg-primary/10" : "hover:bg-accent",
                        )}
                      >
                        <button
                          type="button"
                          aria-label={isDone ? "Mark incomplete" : "Mark complete"}
                          onClick={() => toggle(l.id)}
                          className="shrink-0 cursor-pointer"
                        >
                          {isDone ? (
                            <CheckCircle2 className="size-5 text-success" />
                          ) : (
                            <Circle className="size-5 text-muted-foreground/50" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveId(l.id)}
                          className="flex flex-1 items-center gap-2 text-left cursor-pointer"
                        >
                          <Icon className={cn("size-3.5 shrink-0", isActive ? "text-primary" : "text-muted-foreground")} />
                          <span className={cn("flex-1 truncate text-sm", isActive ? "font-medium text-foreground" : "text-muted-foreground")}>
                            {l.title}
                          </span>
                          <span className="shrink-0 text-xs text-muted-foreground">{l.duration}</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
