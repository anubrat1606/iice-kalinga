"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  Ticket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { studentExams, type StudentExam } from "@/data/student-exams";
import { formatINR, cn } from "@/lib/utils";

// ── Study material catalogue ─────────────────────────────────────────────────
interface StudyItem {
  id: string;
  title: string;
  type: "PDF" | "Notes" | "Video" | "Practice";
  course: string;
  size?: string;
  href?: string;
}

const STUDY_MATERIAL: StudyItem[] = [
  { id: "sm-01", title: "DCA Semester 1 — Study Notes", type: "PDF", course: "DCA – Diploma in Computer Applications", size: "4.2 MB" },
  { id: "sm-02", title: "Computer Fundamentals Reference", type: "Notes", course: "DCA – Diploma in Computer Applications" },
  { id: "sm-03", title: "MS Office Practice Exercises", type: "Practice", course: "DCA – Diploma in Computer Applications" },
  { id: "sm-04", title: "PGDCA Programming Module Slides", type: "PDF", course: "PGDCA – PG Diploma in Computer Applications", size: "6.1 MB" },
  { id: "sm-05", title: "DBMS Theory Notes", type: "Notes", course: "PGDCA – PG Diploma in Computer Applications" },
  { id: "sm-06", title: "Python Programming Workbook", type: "PDF", course: "Python Programming", size: "2.8 MB" },
  { id: "sm-07", title: "Python Practice Exercises", type: "Practice", course: "Python Programming" },
  { id: "sm-08", title: "Web Dev Cheatsheet — HTML & CSS", type: "Notes", course: "Web Development" },
  { id: "sm-09", title: "Tally GST Reference Guide", type: "PDF", course: "Tally with GST", size: "3.5 MB" },
  { id: "sm-10", title: "BCA Semester Notes Bundle", type: "PDF", course: "BCA – Bachelor of Computer Applications", size: "9.4 MB" },
  { id: "sm-11", title: "Java OOP Concepts", type: "Notes", course: "Java Programming" },
  { id: "sm-12", title: "MS Office Quick Reference", type: "PDF", course: "MS Office Professional Training", size: "1.2 MB" },
  { id: "sm-13", title: "Graphic Design Principles", type: "Notes", course: "Graphic Designing Fundamentals" },
  { id: "sm-14", title: "C Programming Practice Set", type: "Practice", course: "C Programming" },
  { id: "sm-15", title: "M.Sc. IT Advanced Topics", type: "PDF", course: "M.Sc. IT – Master of Science in Information Technology", size: "7.8 MB" },
];

const TYPE_STYLE: Record<StudyItem["type"], string> = {
  PDF: "bg-destructive/12 text-destructive",
  Notes: "bg-info/12 text-info",
  Video: "bg-violet-500/12 text-violet-500",
  Practice: "bg-success/12 text-success",
};
const TYPE_ICON: Record<StudyItem["type"], React.ElementType> = {
  PDF: FileText,
  Notes: BookOpen,
  Video: ExternalLink,
  Practice: BookOpen,
};

// ── Component ────────────────────────────────────────────────────────────────
export function StudentExams({ course }: { course?: string }) {
  const [data, setData] = React.useState<StudentExam[]>(studentExams);

  const register = (id: string) =>
    setData((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, registered: true, seat: e.mode === "Online" ? "ONLINE-042" : "TBA" } : e,
      ),
    );

  const registered = data.filter((e) => e.registered);
  const available = data.filter((e) => !e.registered);

  // Show materials for enrolled course first, then all others
  const materials = React.useMemo(() => {
    const mine = course ? STUDY_MATERIAL.filter((m) => m.course === course) : [];
    const other = STUDY_MATERIAL.filter((m) => m.course !== course);
    return [...mine, ...other];
  }, [course]);

  return (
    <Tabs defaultValue="exams" className="space-y-6">
      <TabsList className="grid w-full max-w-xs grid-cols-2">
        <TabsTrigger value="exams">Exams</TabsTrigger>
        <TabsTrigger value="material">Study Material</TabsTrigger>
      </TabsList>

      {/* ── Exams tab ── */}
      <TabsContent value="exams" className="mt-0 space-y-8">
        <section>
          <div className="mb-4 flex items-center gap-2">
            <h2 className="font-display text-lg font-semibold tracking-tight">Registered exams</h2>
            <span className="rounded-full bg-primary/12 px-2 py-0.5 text-xs font-semibold text-primary">
              {registered.length}
            </span>
          </div>
          {registered.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {registered.map((e) => (
                <ExamCard key={e.id} exam={e} registered />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No registered exams yet.
            </p>
          )}
        </section>

        <section>
          <h2 className="mb-4 font-display text-lg font-semibold tracking-tight">Open for registration</h2>
          {available.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {available.map((e) => (
                <ExamCard key={e.id} exam={e} onRegister={() => register(e.id)} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              You&apos;re registered for all open exams.
            </p>
          )}
        </section>
      </TabsContent>

      {/* ── Study material tab ── */}
      <TabsContent value="material" className="mt-0">
        {course && (
          <div className="mb-4 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
            <span className="font-medium text-primary">Your course: </span>
            <span className="text-foreground">{course}</span>
            <span className="ml-2 text-muted-foreground">— materials shown first</span>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((item) => {
            const Icon = TYPE_ICON[item.type];
            const isMine = item.course === course;
            return (
              <div
                key={item.id}
                className={cn(
                  "card-surface flex items-start gap-3.5 p-4 transition-colors hover:border-primary/30",
                  isMine && "border-primary/20 bg-primary/5",
                )}
              >
                <span className={cn("mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl", TYPE_STYLE[item.type])}>
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.course}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={cn("rounded-full px-2 py-0.5 text-[0.65rem] font-semibold", TYPE_STYLE[item.type])}>
                      {item.type}
                    </span>
                    {item.size && <span className="text-xs text-muted-foreground">{item.size}</span>}
                  </div>
                </div>
                <button
                  type="button"
                  title={item.href ? "Open" : "Request from admin"}
                  className="shrink-0 inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
                  onClick={() => {
                    if (item.href) window.open(item.href, "_blank");
                    else alert("Contact your faculty or admin to access this material.");
                  }}
                >
                  <Download className="size-4" />
                </button>
              </div>
            );
          })}
        </div>
      </TabsContent>
    </Tabs>
  );
}

// ── Exam card ────────────────────────────────────────────────────────────────
function ExamCard({
  exam,
  registered,
  onRegister,
}: {
  exam: StudentExam;
  registered?: boolean;
  onRegister?: () => void;
}) {
  return (
    <div className="card-surface flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">{exam.title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{exam.course}</p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
            exam.mode === "Online" ? "bg-info/12 text-info" : "bg-violet-500/12 text-violet-500",
          )}
        >
          {exam.mode}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <CalendarCheck className="size-4" /> {exam.date}
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Clock className="size-4" /> {exam.time}
        </span>
        <span className="col-span-2 inline-flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="size-4 shrink-0" /> {exam.venue}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <span className="text-sm">
          {exam.fee > 0 ? (
            <>
              <span className="text-muted-foreground">Exam fee </span>
              <span className="font-semibold">{formatINR(exam.fee)}</span>
            </>
          ) : (
            <span className="font-medium text-success">No fee</span>
          )}
        </span>
        {registered ? (
          <Button asChild size="sm" variant="gradient">
            <Link href={`/hall-ticket/${encodeURIComponent(exam.id)}`}>
              <Ticket className="size-4" /> Hall ticket
            </Link>
          </Button>
        ) : (
          <Button size="sm" variant="gradient" onClick={onRegister}>
            Register
          </Button>
        )}
      </div>

      <AnimatePresence>
        {registered && exam.seat !== "—" && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-success"
          >
            <Check className="size-3.5" /> Registered · Seat {exam.seat}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
