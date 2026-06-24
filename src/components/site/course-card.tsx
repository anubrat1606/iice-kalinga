"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Signal, Star, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR, formatNumber } from "@/lib/utils";
import type { Course } from "@/data/courses";
import { EnrollDialog } from "@/components/site/enroll-dialog";

export function CourseCard({ course, priority = false }: { course: Course; priority?: boolean }) {
  const [enrollOpen, setEnrollOpen] = React.useState(false);

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-soft-lg"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={course.thumbnail}
          alt={course.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge variant="brand" className="bg-white/90 text-brand-700 backdrop-blur dark:bg-black/50 dark:text-white">
            {course.category}
          </Badge>
          {course.trending && (
            <Badge className="bg-fuchsia-500/90 text-white">Trending</Badge>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <span className="inline-flex items-center gap-1 text-sm font-medium">
            <Star className="size-4 fill-warning text-warning" /> {course.rating}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-white/90">
            <Users className="size-3.5" /> {formatNumber(course.learners, { compact: true })} learners
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {course.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" /> {course.durationMonths} months
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Signal className="size-3.5" /> {course.level}
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Course fee</p>
            <p className="font-display text-xl font-bold tabular-nums">{formatINR(course.fees)}</p>
          </div>
          <Button size="sm" variant="gradient" onClick={() => setEnrollOpen(true)} aria-label={`Enroll in ${course.title}`}>
            Enroll <ArrowRight className="size-4" />
          </Button>
          <EnrollDialog course={course} open={enrollOpen} onOpenChange={setEnrollOpen} />
        </div>
      </div>
    </motion.article>
  );
}
