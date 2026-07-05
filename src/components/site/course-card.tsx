"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, GraduationCap, Signal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import type { Course } from "@/data/courses";
import { EnrollDialog } from "@/components/site/enroll-dialog";
import { cn } from "@/lib/utils";

const STREAM_STYLE: Record<string, { bg: string; accent: string }> = {
  CVRU: { bg: "from-[#16357F] to-[#2451b3]", accent: "#F3C200" },
  IICE: { bg: "from-[#C8161C] to-[#e8353d]", accent: "#F3C200" },
};

export function CourseCard({ course, priority = false }: { course: Course; priority?: boolean }) {
  const [enrollOpen, setEnrollOpen] = React.useState(false);
  const style = STREAM_STYLE[course.stream] ?? STREAM_STYLE.IICE;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-soft-lg"
    >
      {/* Stream banner */}
      <div className={cn("relative flex h-28 items-center justify-between overflow-hidden bg-gradient-to-br px-5", style.bg)}>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-white/60">{course.stream}</p>
          <p className="mt-1 font-black text-2xl tracking-wider text-white/15 select-none leading-none">
            {course.stream === "CVRU" ? "KALINGA" : "IICE"}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <Badge style={{ background: "rgba(255,255,255,0.15)", color: "white", borderColor: "rgba(255,255,255,0.25)" }}>
            {course.category}
          </Badge>
          {course.trending && (
            <Badge className="bg-[#F3C200] text-black border-0">Trending</Badge>
          )}
          {course.popular && !course.trending && (
            <Badge className="bg-white/20 text-white border-0">Popular</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {course.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {course.durationMonths >= 12
              ? `${course.durationMonths / 12} yr${course.durationMonths / 12 > 1 ? "s" : ""}`
              : `${course.durationMonths} month${course.durationMonths > 1 ? "s" : ""}`}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Signal className="size-3.5" /> {course.level}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="size-3.5" /> {course.stream}
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Course fee</p>
            <p className="font-display text-xl font-bold tabular-nums">{formatINR(course.fees)}</p>
            {course.durationMonths >= 12 && (
              <p className="text-[0.65rem] text-muted-foreground">per year</p>
            )}
          </div>
          <Button size="sm" variant="gradient" onClick={() => setEnrollOpen(true)} aria-label={`Enrol in ${course.title}`}>
            Enrol <ArrowRight className="size-4" />
          </Button>
          <EnrollDialog course={course} open={enrollOpen} onOpenChange={setEnrollOpen} />
        </div>
      </div>
    </motion.article>
  );
}
