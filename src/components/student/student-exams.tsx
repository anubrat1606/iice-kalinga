"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, Check, Clock, MapPin, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { studentExams, type StudentExam } from "@/data/student-exams";
import { formatINR, cn } from "@/lib/utils";

export function StudentExams() {
  const [data, setData] = React.useState<StudentExam[]>(studentExams);

  const register = (id: string) => setData((prev) => prev.map((e) => (e.id === id ? { ...e, registered: true, seat: e.mode === "Online" ? "ONLINE-042" : "TBA" } : e)));

  const registered = data.filter((e) => e.registered);
  const available = data.filter((e) => !e.registered);

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-4 flex items-center gap-2">
          <h2 className="font-display text-lg font-semibold tracking-tight">Registered exams</h2>
          <span className="rounded-full bg-primary/12 px-2 py-0.5 text-xs font-semibold text-primary">{registered.length}</span>
        </div>
        {registered.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {registered.map((e) => (
              <ExamCard key={e.id} exam={e} registered />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">No registered exams yet.</p>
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
          <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">You're registered for all open exams.</p>
        )}
      </section>
    </div>
  );
}

function ExamCard({ exam, registered, onRegister }: { exam: StudentExam; registered?: boolean; onRegister?: () => void }) {
  return (
    <div className="card-surface flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">{exam.title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{exam.course}</p>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium", exam.mode === "Online" ? "bg-info/12 text-info" : "bg-violet-500/12 text-violet-500")}>{exam.mode}</span>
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
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 inline-flex items-center gap-1.5 text-xs text-success">
            <Check className="size-3.5" /> Registered · Seat {exam.seat}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
