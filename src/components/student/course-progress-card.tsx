"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { EnrolledCourse } from "@/data/student";

export function CourseProgressCard({ course }: { course: EnrolledCourse }) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-soft-md"
    >
      <Link href={`/student/courses/${course.slug}`} className="relative block aspect-[16/9] overflow-hidden">
        <Image
          src={course.thumbnail}
          alt={course.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <Badge variant="brand" className="absolute left-3 top-3 bg-white/90 text-brand-700 backdrop-blur dark:bg-black/50 dark:text-white">
          {course.category}
        </Badge>
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center justify-between text-xs font-medium text-white">
            <span>{course.progress}% complete</span>
            <span>{course.completedLessons}/{course.totalLessons} lessons</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/25">
            <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${course.progress}%` }} />
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
          {course.title}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">by {course.instructor}</p>
        <p className="mt-3 line-clamp-1 text-xs text-muted-foreground">
          Up next · <span className="text-foreground">{course.nextLesson}</span>
        </p>
        <Button asChild variant="gradient" size="sm" className="mt-4 w-full">
          <Link href={`/student/courses/${course.slug}`}>
            <PlayCircle className="size-4" /> Continue learning
          </Link>
        </Button>
      </div>
    </motion.article>
  );
}
