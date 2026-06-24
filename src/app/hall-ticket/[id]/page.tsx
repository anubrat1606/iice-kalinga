import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, UserRound } from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import { PrintButton } from "@/components/site/print-button";
import { getStudentExam, studentProfile } from "@/data/student-exams";
import { qrSvg } from "@/lib/certificate";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `Hall Ticket ${decodeURIComponent(id)}`, robots: { index: false } };
}

const instructions = [
  "Carry this hall ticket and a valid photo ID to the examination.",
  "Report to the venue at least 30 minutes before the start time.",
  "Electronic devices are not permitted unless specified for online exams.",
  "Seat number is final; do not occupy any other seat.",
];

export default async function HallTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const exam = getStudentExam(decodeURIComponent(id));
  if (!exam) notFound();

  const qr = await qrSvg(`IICE-HALLTICKET|${exam.id}|${studentProfile.roll}|${exam.seat}`);

  const details = [
    { label: "Exam", value: exam.title },
    { label: "Date", value: exam.date },
    { label: "Time", value: exam.time },
    { label: "Duration", value: `${exam.durationMins} min` },
    { label: "Mode", value: exam.mode },
    { label: "Total marks", value: String(exam.totalMarks) },
  ];

  return (
    <main className="min-h-dvh bg-muted/40 px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link href="/student/exams" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to examinations
          </Link>
          <PrintButton label="Download / Print" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-white text-slate-900 shadow-soft-lg print:shadow-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-brand-500 bg-slate-50 px-6 py-5">
            <div className="flex items-center gap-2.5">
              <LogoMark />
              <div className="leading-none">
                <p className="font-display text-base font-bold tracking-tight">IICE Kalinga</p>
                <p className="text-[0.6rem] font-medium uppercase tracking-[0.18em] text-slate-500">Institute of Excellence</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display text-sm font-bold uppercase tracking-wide text-brand-600">Hall Ticket</p>
              <p className="font-mono text-xs text-slate-500">{exam.id}</p>
            </div>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-[1.6fr_1fr]">
            {/* Candidate + exam */}
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Candidate</p>
                <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                  <Cell label="Name" value={studentProfile.name} />
                  <Cell label="Roll no." value={studentProfile.roll} mono />
                  <Cell label="Course" value={studentProfile.course} />
                  <Cell label="Batch" value={studentProfile.batch} mono />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Examination</p>
                <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                  {details.map((d) => (
                    <Cell key={d.label} label={d.label} value={d.value} />
                  ))}
                </div>
                <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm">
                  <span className="text-slate-500">Venue · </span>
                  <span className="font-medium">{exam.venue}</span>
                  <span className="ml-2 rounded-full bg-brand-500/12 px-2 py-0.5 text-xs font-semibold text-brand-700">Seat {exam.seat}</span>
                </div>
              </div>
            </div>

            {/* QR + photo */}
            <div className="flex flex-col items-center gap-4 border-t border-slate-200 pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <div className="flex size-24 items-center justify-center rounded-xl border border-slate-200 text-slate-300">
                <UserRound className="size-10" />
              </div>
              <p className="text-[0.65rem] font-medium uppercase tracking-wide text-slate-400">Candidate photo</p>
              <div className="size-[100px] rounded-lg border border-slate-200 bg-white p-1.5" dangerouslySetInnerHTML={{ __html: qr }} />
              <p className="text-[0.6rem] font-medium uppercase tracking-wide text-slate-400">Scan to verify</p>
            </div>
          </div>

          {/* Instructions */}
          <div className="border-t border-slate-200 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Instructions</p>
            <ol className="mt-2 space-y-1.5 text-sm text-slate-600">
              {instructions.map((ins, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-semibold text-brand-600">{i + 1}.</span> {ins}
                </li>
              ))}
            </ol>
            <div className="mt-6 flex justify-end">
              <div className="w-48 border-t border-slate-300 pt-1.5 text-center text-xs font-medium text-slate-600">Controller of Examinations</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function Cell({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`mt-0.5 font-medium ${mono ? "font-mono text-sm" : ""}`}>{value}</p>
    </div>
  );
}
