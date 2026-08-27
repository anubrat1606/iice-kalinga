"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  CalendarCheck,
  CalendarRange,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileText,
  GraduationCap,
  IndianRupee,
  Loader2,
  Sheet,
  Table2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toCSV, downloadCSV, downloadXLSX, downloadPDF, type CsvColumn } from "@/lib/export";
import { fetchStudents } from "@/lib/api/students";
import { fetchLeads } from "@/lib/api/leads";
import { fetchFinance } from "@/lib/api/finance";
import { fetchExams } from "@/lib/api/exams";
import type { StudentRecord } from "@/data/admin-students";
import type { Lead } from "@/data/leads";
import type { Transaction } from "@/data/admin-finance";
import type { ExamRow } from "@/data/admin-exams";
import { cn } from "@/lib/utils";

type Format = "csv" | "xlsx" | "pdf";

interface ReportCard {
  key: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  count: number;
  exportAs: (format: Format) => void | Promise<void>;
}

function makeReport<T>(cfg: {
  key: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  filename: string;
  sheet: string;
  rows: T[];
  columns: CsvColumn<T>[];
}): ReportCard {
  return {
    key: cfg.key,
    title: cfg.title,
    desc: cfg.desc,
    icon: cfg.icon,
    accent: cfg.accent,
    count: cfg.rows.length,
    exportAs: (format) => {
      if (format === "csv") return downloadCSV(cfg.filename, toCSV(cfg.rows, cfg.columns));
      if (format === "xlsx") return downloadXLSX(cfg.filename, cfg.sheet, cfg.rows, cfg.columns);
      return downloadPDF(cfg.filename, `${cfg.title} Report`, cfg.rows, cfg.columns);
    },
  };
}

function buildReports(data: {
  students: StudentRecord[];
  leads: Lead[];
  transactions: Transaction[];
  exams: ExamRow[];
}): ReportCard[] {
  const { students, leads, transactions, exams } = data;
  const attendanceRows = students.map((s) => ({ id: s.id, name: s.name, course: s.course, batch: s.batch, attendance: s.attendance }));

  return [
  makeReport({
    key: "students",
    title: "Students",
    desc: "Full roster with contact, batch, fees and attendance.",
    icon: GraduationCap,
    accent: "bg-brand-500/10 text-brand-500",
    filename: "iice-students-report",
    sheet: "Students",
    rows: students,
    columns: [
      { key: "id", label: "Student ID" },
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "city", label: "City" },
      { key: "course", label: "Course" },
      { key: "batch", label: "Batch" },
      { key: "status", label: "Status" },
      { key: "attendance", label: "Attendance %" },
      { key: "feesPaid", label: "Fees Paid" },
      { key: "feesTotal", label: "Fees Total" },
    ],
  }),
  makeReport({
    key: "revenue",
    title: "Revenue",
    desc: "All transactions — payments, refunds, scholarships and discounts.",
    icon: IndianRupee,
    accent: "bg-success/10 text-success",
    filename: "iice-revenue-report",
    sheet: "Revenue",
    rows: transactions,
    columns: [
      { key: "id", label: "Transaction ID" },
      { key: "student", label: "Student" },
      { key: "course", label: "Course" },
      { key: "amount", label: "Amount" },
      { key: "type", label: "Type" },
      { key: "method", label: "Method" },
      { key: "status", label: "Status" },
      { key: "date", label: "Date" },
    ],
  }),
  makeReport({
    key: "leads",
    title: "Leads",
    desc: "Admissions pipeline with status, source and assigned owner.",
    icon: Users,
    accent: "bg-info/10 text-info",
    filename: "iice-leads-report",
    sheet: "Leads",
    rows: leads,
    columns: [
      { key: "id", label: "Lead ID" },
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "email", label: "Email" },
      { key: "city", label: "City" },
      { key: "course", label: "Course" },
      { key: "status", label: "Status" },
      { key: "source", label: "Source" },
      { key: "assignedTo", label: "Owner" },
      { key: "value", label: "Value" },
      { key: "createdAt", label: "Created" },
    ],
  }),
  makeReport({
    key: "exams",
    title: "Examinations",
    desc: "Scheduled exams with registrations and current status.",
    icon: CalendarCheck,
    accent: "bg-violet-500/10 text-violet-500",
    filename: "iice-exams-report",
    sheet: "Examinations",
    rows: exams,
    columns: [
      { key: "id", label: "Exam ID" },
      { key: "title", label: "Title" },
      { key: "course", label: "Course" },
      { key: "date", label: "Date" },
      { key: "time", label: "Time" },
      { key: "mode", label: "Mode" },
      { key: "registrations", label: "Registrations" },
      { key: "status", label: "Status" },
    ],
  }),
  makeReport({
    key: "attendance",
    title: "Attendance",
    desc: "Per-student attendance percentages across batches.",
    icon: ClipboardCheck,
    accent: "bg-warning/10 text-warning",
    filename: "iice-attendance-report",
    sheet: "Attendance",
    rows: attendanceRows,
    columns: [
      { key: "id", label: "Student ID" },
      { key: "name", label: "Name" },
      { key: "course", label: "Course" },
      { key: "batch", label: "Batch" },
      { key: "attendance", label: "Attendance %" },
    ],
  }),
  ];
}

const formatMeta: { id: Format; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "csv", label: "CSV", icon: Table2 },
  { id: "xlsx", label: "Excel (.xlsx)", icon: Sheet },
  { id: "pdf", label: "PDF", icon: FileText },
];

export function ReportsManager() {
  const [done, setDone] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [reports, setReports] = React.useState<ReportCard[]>([]);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    let active = true;
    Promise.all([fetchStudents(), fetchLeads(), fetchFinance(), fetchExams()])
      .then(([studentsRes, leadsRes, financeRes, examsRes]) => {
        if (!active) return;
        setReports(buildReports({ students: studentsRes, leads: leadsRes, transactions: financeRes.transactions, exams: examsRes }));
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setReports(buildReports({ students: [], leads: [], transactions: [], exams: [] }));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const run = async (report: ReportCard, format: Format) => {
    const tag = `${report.key}:${format}`;
    setBusy(tag);
    try {
      await report.exportAs(format);
      setDone(tag);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(null), 2500);
    } finally {
      setBusy(null);
    }
  };

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 px-5 py-4">
        <div>
          <p className="text-sm font-medium">Reporting period</p>
          <p className="text-xs text-muted-foreground">Reports include all records in the current dataset.</p>
        </div>
        <button className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent cursor-pointer">
          <CalendarRange className="size-4" /> This academic year
        </button>
      </div>

      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card-surface h-[196px] animate-pulse p-6" />
          ))}
        </div>
      )}

      {!loading && (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {reports.map((r) => {
          const cardBusy = busy?.startsWith(`${r.key}:`);
          const cardDone = done?.startsWith(`${r.key}:`) ? done.split(":")[1] : null;
          return (
            <motion.div
              key={r.key}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="card-surface flex flex-col p-6"
            >
              <div className="flex items-center justify-between">
                <span className={cn("inline-flex size-11 items-center justify-center rounded-xl", r.accent)}>
                  <r.icon className="size-5" />
                </span>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                  {r.count} rows
                </span>
              </div>
              <h3 className="mt-4 font-display text-base font-semibold tracking-tight">{r.title} report</h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">{r.desc}</p>

              <div className="mt-5">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="gradient" size="sm" className="w-full" disabled={cardBusy}>
                      {cardBusy ? (
                        <>
                          <Loader2 className="size-4 animate-spin" /> Generating…
                        </>
                      ) : (
                        <>
                          <Sheet className="size-4" /> Export
                          <ChevronDown className="ml-auto size-4 opacity-70" />
                        </>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[var(--radix-dropdown-menu-trigger-width)]">
                    {formatMeta.map((f) => (
                      <DropdownMenuItem key={f.id} onClick={() => run(r, f.id)}>
                        <f.icon /> {f.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="mt-3 h-4 text-center text-xs">
                {cardDone ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-success">
                    <Check className="size-3.5" /> {cardDone.toUpperCase()} downloaded
                  </span>
                ) : (
                  <span className="text-muted-foreground">CSV · Excel · PDF</span>
                )}
              </p>
            </motion.div>
          );
        })}
      </div>
      )}
    </div>
  );
}
