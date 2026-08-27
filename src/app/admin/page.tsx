import Link from "next/link";
import { ArrowRight, CalendarRange, Download } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-title";
import { KpiCard } from "@/components/admin/kpi-card";
import { ChartCard, LegendDot } from "@/components/admin/chart-card";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  RevenueChart,
  GrowthChart,
  FunnelChartView,
  PopularityChart,
} from "@/components/admin/charts";
import { Button } from "@/components/ui/button";
import { getAdminOverview } from "@/lib/admin/metrics";
import { formatINR, initials } from "@/lib/utils";
import { cn } from "@/lib/utils";

const toneDot: Record<string, string> = {
  success: "bg-success",
  info: "bg-info",
  warning: "bg-warning",
};

export default async function AdminDashboardPage() {
  const { kpis, activity: activityFeed, recentLeads: recent, coursePopularity, leadFunnel, revenueSeries, studentGrowth } = await getAdminOverview();

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Welcome back, Admin 👋" description="Here's what's happening across IICE Kalinga today.">
        <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-muted-foreground">
          <CalendarRange className="size-4" /> Last 12 months
        </span>
        <Button asChild variant="gradient" size="default" className="h-10">
          <Link href="/admin/reports">
            <Download className="size-4" /> Export
          </Link>
        </Button>
      </AdminPageHeader>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((item, i) => (
          <KpiCard key={item.key} item={item} index={i} />
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Revenue growth"
          description="Monthly collections, last 12 months"
          className="lg:col-span-2"
          legend={<LegendDot color="hsl(250 84% 62%)" label="Revenue" />}
        >
          <RevenueChart data={revenueSeries} />
        </ChartCard>

        <ChartCard title="Lead funnel" description="Admissions pipeline this quarter">
          <FunnelChartView data={leadFunnel} />
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Student growth"
          description="Active students & monthly leads"
          className="lg:col-span-2"
          legend={
            <>
              <LegendDot color="hsl(265 85% 62%)" label="Students" />
              <LegendDot color="hsl(292 80% 60%)" label="Leads" />
            </>
          }
        >
          <GrowthChart data={studentGrowth} />
        </ChartCard>

        <ChartCard title="Course popularity" description="Enrollments by program">
          <PopularityChart data={coursePopularity} />
        </ChartCard>
      </div>

      {/* Recent leads + activity */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card-surface lg:col-span-2">
          <div className="flex items-center justify-between p-5">
            <div>
              <h3 className="font-display text-base font-semibold tracking-tight">Recent leads</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">Latest admissions activity</p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/leads">
                View all <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-2.5 font-medium">Lead</th>
                  <th className="hidden px-5 py-2.5 font-medium sm:table-cell">Course</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                  <th className="px-5 py-2.5 text-right font-medium">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.map((lead) => (
                  <tr key={lead.id} className="transition-colors hover:bg-accent/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex size-9 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                          {initials(lead.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{lead.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{lead.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-5 py-3 text-muted-foreground sm:table-cell">{lead.course}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums">{formatINR(lead.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-display text-base font-semibold tracking-tight">Activity</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Real-time across the platform</p>
          <ol className="mt-5 space-y-5">
            {activityFeed.map((a, i) => (
              <li key={a.id} className="relative flex gap-3.5 pl-1">
                {i !== activityFeed.length - 1 && (
                  <span className="absolute left-[7px] top-5 h-full w-px bg-border" />
                )}
                <span className={cn("mt-1 size-3.5 shrink-0 rounded-full ring-4 ring-card", toneDot[a.tone])} />
                <div className="-mt-0.5">
                  <p className="text-sm leading-snug">
                    <span className="font-medium">{a.actor}</span>{" "}
                    <span className="text-muted-foreground">{a.action}</span>{" "}
                    <span className="font-medium">{a.target}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{a.at}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
