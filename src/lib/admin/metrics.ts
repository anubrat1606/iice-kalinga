import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import {
  kpis as seedKpis,
  activityFeed as seedActivity,
  coursePopularity as seedPopularity,
  leadFunnel as seedFunnel,
} from "@/data/admin";
import { leads as seedLeads } from "@/data/leads";
import { programs } from "@/data/programs";
import type { LeadStatus } from "@/config/site";

export interface RecentLead {
  id: string;
  name: string;
  city: string;
  course: string;
  status: LeadStatus;
  value: number;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  tone: string;
  at: string;
}

export interface AdminOverview {
  source: "db" | "seed";
  kpis: typeof seedKpis;
  recentLeads: RecentLead[];
  activity: ActivityItem[];
  coursePopularity: { course: string; enrollments: number }[];
  leadFunnel: typeof seedFunnel;
}

const OPEN_LEAD_STATUSES = ["new", "contacted", "interested", "follow_up", "payment_pending"];

const ACTION_LABEL: Record<string, string> = {
  create: "created",
  update: "updated",
  delete: "deleted",
  suspend: "suspended",
  publish: "published",
  payment: "recorded payment",
  login: "signed in",
  export: "exported",
};

const ACTION_TONE: Record<string, string> = {
  create: "info",
  update: "info",
  delete: "warning",
  suspend: "warning",
  publish: "info",
  payment: "success",
  login: "info",
  export: "info",
};

const FUNNEL_STAGES: { key: string; stage: string; fill: string }[] = [
  { key: "new", stage: "New", fill: "hsl(217 91% 60%)" },
  { key: "contacted", stage: "Contacted", fill: "hsl(250 84% 62%)" },
  { key: "interested", stage: "Interested", fill: "hsl(265 85% 62%)" },
  { key: "follow_up", stage: "Follow-Up", fill: "hsl(280 82% 60%)" },
  { key: "payment_pending", stage: "Payment Pending", fill: "hsl(292 80% 58%)" },
  { key: "enrolled", stage: "Enrolled", fill: "hsl(142 70% 45%)" },
];

function relativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  const days = Math.round(hrs / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

/** Real KPI cards + recent leads + activity + chart data, with per-section seed fallback. */
export async function getAdminOverview(): Promise<AdminOverview> {
  if (!isDbConfigured()) {
    return {
      source: "seed",
      kpis: seedKpis,
      recentLeads: seedLeads.slice(0, 5).map((l) => ({ id: l.id, name: l.name, city: l.city, course: l.course, status: l.status, value: l.value })),
      activity: seedActivity.map((a) => ({ ...a })),
      coursePopularity: seedPopularity,
      leadFunnel: seedFunnel,
    };
  }

  await connectDB();
  const { Student } = await import("@/models/Student");
  const { Lead } = await import("@/models/Lead");
  const { AuditLog } = await import("@/models/AuditLog");

  const [students, leadDocs, auditDocs] = await Promise.all([
    Student.find().lean() as Promise<any[]>,
    Lead.find().sort({ createdAt: -1 }).lean() as Promise<any[]>,
    AuditLog.find().sort({ at: -1 }).limit(6).lean() as Promise<any[]>,
  ]);

  // KPIs
  const totalStudents = students.length;
  const activeStudents = students.filter((s) => (s.status || "active") === "active").length;
  const revenue = students.reduce((sum, s) => sum + (s.feesTotal || 0), 0);
  const openLeads = leadDocs.filter((l) => OPEN_LEAD_STATUSES.includes(l.status)).length;

  const override: Record<string, number> = {
    students: totalStudents,
    active: activeStudents,
    revenue,
    leads: openLeads,
    courses: programs.length,
  };
  const kpis = seedKpis.map((k) => (k.key in override ? { ...k, value: override[k.key] } : k));

  // Recent leads
  const recentLeads: RecentLead[] = leadDocs.length
    ? leadDocs.slice(0, 5).map((l) => ({
        id: l.leadId || String(l._id),
        name: l.name,
        city: l.city || "—",
        course: l.course,
        status: l.status as LeadStatus,
        value: l.value || 0,
      }))
    : seedLeads.slice(0, 5).map((l) => ({ id: l.id, name: l.name, city: l.city, course: l.course, status: l.status, value: l.value }));

  // Activity from the audit log
  const activity: ActivityItem[] = auditDocs.length
    ? auditDocs.map((a) => ({
        id: String(a._id),
        actor: a.role ? `${a.actor} (${a.role})` : a.actor,
        action: ACTION_LABEL[a.action] || a.action,
        target: a.target,
        tone: ACTION_TONE[a.action] || "info",
        at: a.at ? relativeTime(new Date(a.at)) : "recently",
      }))
    : seedActivity.map((a) => ({ ...a }));

  // Course popularity (real enrollment distribution)
  const courseCounts = new Map<string, number>();
  for (const s of students) {
    if (!s.course) continue;
    courseCounts.set(s.course, (courseCounts.get(s.course) || 0) + 1);
  }
  const coursePopularity = courseCounts.size
    ? [...courseCounts.entries()]
        .map(([course, enrollments]) => ({ course, enrollments }))
        .sort((a, b) => b.enrollments - a.enrollments)
        .slice(0, 6)
    : seedPopularity;

  // Lead funnel by status
  const leadFunnel = leadDocs.length
    ? FUNNEL_STAGES.map((s) => ({
        stage: s.stage,
        value: leadDocs.filter((l) => l.status === s.key).length,
        fill: s.fill,
      })).filter((s) => s.value > 0)
    : seedFunnel;

  return {
    source: "db",
    kpis,
    recentLeads,
    activity,
    coursePopularity,
    leadFunnel: leadFunnel.length ? leadFunnel : seedFunnel,
  };
}
