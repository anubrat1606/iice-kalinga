import Link from "next/link";
import type { Metadata } from "next";
import { Award, FileText, TrendingUp, Trophy } from "lucide-react";
import { PageHeading } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";
import { studentResults, gradePoint } from "@/data/student-exams";
import { getSessionStudent } from "@/lib/student/session";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Results" };

function gradeBadge(grade: string) {
  if (grade.startsWith("A")) return "bg-success/12 text-success";
  if (grade.startsWith("B")) return "bg-info/12 text-info";
  return "bg-warning/15 text-warning";
}

interface RealResult {
  id: string;
  title: string;
  course: string;
  date: string;
  marks: number;
  total: number;
  grade: string;
  status: "Passed" | "Failed";
}

async function getRealResults(studentId: string, myCourses: string[]): Promise<RealResult[]> {
  if (!isDbConfigured()) return [];
  await connectDB();
  const { Result } = await import("@/models/Result");
  const { Exam } = await import("@/models/Exam");

  const docs = await Result.find({ student: studentId }).lean();
  if (!docs.length) return [];

  const examIds = docs.map((d: any) => d.exam);
  const exams = await Exam.find({ _id: { $in: examIds }, status: "published" }).lean();
  const examById = new Map(exams.map((e: any) => [String(e._id), e]));

  return docs
    .filter((d: any) => examById.has(String(d.exam)))
    .map((d: any) => {
      const exam = examById.get(String(d.exam));
      return {
        id: String(d._id),
        title: exam.title,
        course: exam.course,
        date: exam.date || "—",
        marks: d.marks,
        total: d.totalMarks,
        grade: d.grade,
        status: d.status === "pass" ? "Passed" as const : "Failed" as const,
      };
    });
}

export default async function StudentResultsPage() {
  const me = await getSessionStudent();

  if (!me) {
    const totalMarks = studentResults.reduce((s, r) => s + r.marks, 0);
    const totalMax = studentResults.reduce((s, r) => s + r.total, 0);
    const overall = Math.round((totalMarks / totalMax) * 100);
    const cgpa = (studentResults.reduce((s, r) => s + gradePoint(r.grade), 0) / studentResults.length).toFixed(1);
    const passed = studentResults.filter((r) => r.status === "Passed").length;
    const stats = [
      { icon: TrendingUp, label: "Overall", value: `${overall}%`, tone: "text-primary" },
      { icon: Trophy, label: "CGPA", value: cgpa, tone: "text-foreground" },
      { icon: Award, label: "Exams passed", value: `${passed}/${studentResults.length}`, tone: "text-success" },
    ];
    return <ResultsView stats={stats} results={studentResults} downloadHref="/marksheet" />;
  }

  const myCourses = me.courses.length ? me.courses : [me.course].filter(Boolean);
  const results = await getRealResults(me.id, myCourses);

  if (!results.length) {
    return (
      <div className="space-y-6">
        <PageHeading title="Results" description="Your examination results and academic standing." />
        <div className="card-surface flex flex-col items-center gap-2 py-16 text-center">
          <Trophy className="size-8 text-muted-foreground" />
          <p className="font-medium">No published results yet</p>
          <p className="text-sm text-muted-foreground">Results appear here once your exams are graded and published by admin.</p>
        </div>
      </div>
    );
  }

  const totalMarks = results.reduce((s, r) => s + r.marks, 0);
  const totalMax = results.reduce((s, r) => s + r.total, 0);
  const overall = totalMax > 0 ? Math.round((totalMarks / totalMax) * 100) : 0;
  const cgpa = (results.reduce((s, r) => s + gradePoint(r.grade), 0) / results.length).toFixed(1);
  const passed = results.filter((r) => r.status === "Passed").length;
  const stats = [
    { icon: TrendingUp, label: "Overall", value: `${overall}%`, tone: "text-primary" },
    { icon: Trophy, label: "CGPA", value: cgpa, tone: "text-foreground" },
    { icon: Award, label: "Exams passed", value: `${passed}/${results.length}`, tone: "text-success" },
  ];

  return <ResultsView stats={stats} results={results} downloadHref="/marksheet" />;
}

function ResultsView({
  stats,
  results,
  downloadHref,
}: {
  stats: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; tone: string }[];
  results: { id: string; title: string; course: string; date: string; marks: number; total: number; grade: string; status: string }[];
  downloadHref: string;
}) {
  return (
    <div className="space-y-6">
      <PageHeading title="Results" description="Your examination results and academic standing.">
        <Button asChild variant="gradient" className="h-10">
          <Link href={downloadHref}>
            <FileText className="size-4" /> Download marksheet
          </Link>
        </Button>
      </PageHeading>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card-surface p-5">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <s.icon className="size-5" />
            </span>
            <p className="mt-4 text-sm text-muted-foreground">{s.label}</p>
            <p className={cn("mt-0.5 font-display text-2xl font-bold tracking-tight tabular-nums", s.tone)}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Examination</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Date</th>
                <th className="px-5 py-3 text-right font-medium">Marks</th>
                <th className="px-5 py-3 text-center font-medium">Grade</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {results.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-accent/40">
                  <td className="px-5 py-3.5">
                    <p className="font-medium">{r.title}</p>
                    <p className="text-xs text-muted-foreground">{r.course}</p>
                  </td>
                  <td className="hidden px-5 py-3.5 text-muted-foreground sm:table-cell">{r.date}</td>
                  <td className="px-5 py-3.5 text-right font-medium tabular-nums">
                    {r.marks}<span className="text-muted-foreground">/{r.total}</span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-semibold", gradeBadge(r.grade))}>{r.grade}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium", r.status === "Passed" ? "text-success" : "text-destructive")}>
                      <span className={cn("size-1.5 rounded-full", r.status === "Passed" ? "bg-success" : "bg-destructive")} /> {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
