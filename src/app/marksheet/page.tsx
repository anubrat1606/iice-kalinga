import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import { PrintButton } from "@/components/site/print-button";
import { studentProfile, studentResults, gradePoint } from "@/data/student-exams";
import { qrSvg } from "@/lib/certificate";

export const metadata: Metadata = { title: "Marksheet", robots: { index: false } };

export default async function MarksheetPage() {
  const totalMarks = studentResults.reduce((s, r) => s + r.marks, 0);
  const totalMax = studentResults.reduce((s, r) => s + r.total, 0);
  const overall = Math.round((totalMarks / totalMax) * 100);
  const cgpa = (studentResults.reduce((s, r) => s + gradePoint(r.grade), 0) / studentResults.length).toFixed(1);
  const passed = studentResults.every((r) => r.status === "Passed");
  const qr = await qrSvg(`IICE-MARKSHEET|${studentProfile.roll}|${overall}%`);

  return (
    <main className="min-h-dvh bg-muted/40 px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link href="/student/results" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to results
          </Link>
          <PrintButton label="Download / Print" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-white text-slate-900 shadow-soft-lg print:shadow-none">
          <div className="flex items-center justify-between border-b-2 border-brand-500 bg-slate-50 px-6 py-5">
            <div className="flex items-center gap-2.5">
              <LogoMark />
              <div className="leading-none">
                <p className="font-display text-base font-bold tracking-tight">IICE Kalinga</p>
                <p className="text-[0.6rem] font-medium uppercase tracking-[0.18em] text-slate-500">Institute of Excellence</p>
              </div>
            </div>
            <p className="font-display text-sm font-bold uppercase tracking-wide text-brand-600">Statement of Marks</p>
          </div>

          <div className="grid grid-cols-2 gap-3 px-6 py-5 text-sm sm:grid-cols-4">
            <Cell label="Name" value={studentProfile.name} />
            <Cell label="Roll no." value={studentProfile.roll} mono />
            <Cell label="Course" value={studentProfile.course} />
            <Cell label="Batch" value={studentProfile.batch} mono />
          </div>

          <div className="px-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Examination</th>
                  <th className="px-3 py-2.5 font-medium">Date</th>
                  <th className="px-3 py-2.5 text-right font-medium">Marks</th>
                  <th className="px-3 py-2.5 text-center font-medium">Grade</th>
                  <th className="py-2.5 pl-3 text-center font-medium">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentResults.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-medium">{r.title}</td>
                    <td className="px-3 py-3 text-slate-500">{r.date}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{r.marks}/{r.total}</td>
                    <td className="px-3 py-3 text-center font-semibold">{r.grade}</td>
                    <td className="py-3 pl-3 text-center font-medium text-emerald-600">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="m-6 grid gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-4">
            <Summary label="Total" value={`${totalMarks} / ${totalMax}`} />
            <Summary label="Percentage" value={`${overall}%`} />
            <Summary label="CGPA" value={cgpa} />
            <Summary label="Result" value={passed ? "PASS" : "FAIL"} highlight={passed} />
          </div>

          <div className="flex items-end justify-between gap-4 border-t border-slate-200 px-6 py-5">
            <div className="flex flex-col items-center">
              <div className="size-[88px] rounded-lg border border-slate-200 bg-white p-1.5" dangerouslySetInnerHTML={{ __html: qr }} />
              <p className="mt-1.5 text-[0.6rem] font-medium uppercase tracking-wide text-slate-400">Scan to verify</p>
            </div>
            <div className="w-44 border-t border-slate-300 pt-1.5 text-center text-xs font-medium text-slate-600">Controller of Examinations</div>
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

function Summary({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="text-center">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-1 font-display text-xl font-bold tabular-nums ${highlight ? "text-emerald-600" : "text-slate-900"}`}>{value}</p>
    </div>
  );
}
