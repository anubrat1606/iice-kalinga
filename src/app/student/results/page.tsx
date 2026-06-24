import Link from "next/link";
import type { Metadata } from "next";
import { Award, FileText, TrendingUp, Trophy } from "lucide-react";
import { PageHeading } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";
import { studentResults, gradePoint } from "@/data/student-exams";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Results" };

function gradeBadge(grade: string) {
  if (grade.startsWith("A")) return "bg-success/12 text-success";
  if (grade.startsWith("B")) return "bg-info/12 text-info";
  return "bg-warning/15 text-warning";
}

export default function StudentResultsPage() {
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

  return (
    <div className="space-y-6">
      <PageHeading title="Results" description="Your examination results and academic standing.">
        <Button asChild variant="gradient" className="h-10">
          <Link href="/marksheet">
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
              {studentResults.map((r) => (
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
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
                      <span className="size-1.5 rounded-full bg-success" /> {r.status}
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
