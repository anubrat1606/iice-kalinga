"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Funnel,
  FunnelChart,
  LabelList,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { coursePopularity, leadFunnel, revenueSeries, studentGrowth } from "@/data/admin";
import type { RevenuePoint, GrowthPoint } from "@/lib/admin/metrics";
import { formatINR, formatNumber } from "@/lib/utils";

// Brand series colors are intentionally theme-invariant (they match --gradient-brand).
const INDIGO = "hsl(250 84% 62%)";
const VIOLET = "hsl(265 85% 62%)";
const FUCHSIA = "hsl(292 80% 60%)";

/** Reads chart chrome colors from the live design tokens so axes/grid/surface track the theme. */
function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const [c, setC] = React.useState({
    axis: "hsl(240 8% 56%)",
    grid: "hsl(240 10% 50% / 0.18)",
    surface: "hsl(240 18% 8%)",
  });
  React.useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const read = (name: string) => styles.getPropertyValue(name).trim();
    const mf = read("--muted-foreground");
    const bd = read("--border");
    const cd = read("--card");
    setC({
      axis: mf ? `hsl(${mf})` : "hsl(240 8% 56%)",
      grid: bd ? `hsl(${bd})` : "hsl(240 10% 50% / 0.18)",
      surface: cd ? `hsl(${cd})` : "hsl(240 18% 8%)",
    });
  }, [resolvedTheme]);
  return c;
}

function TooltipCard({ active, payload, label, formatter }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-popover/95 px-3 py-2 shadow-soft-md backdrop-blur-xl">
      {label && <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>}
      {payload.map((p: any) => (
        <p key={p.dataKey ?? p.name} className="flex items-center gap-2 text-sm font-semibold">
          <span className="size-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="capitalize text-muted-foreground">{p.name}:</span>
          <span className="tabular-nums">{formatter ? formatter(p.value) : p.value}</span>
        </p>
      ))}
    </div>
  );
}

export function RevenueChart({ data = revenueSeries }: { data?: RevenuePoint[] } = {}) {
  const { axis, grid, surface } = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={INDIGO} stopOpacity={0.4} />
            <stop offset="100%" stopColor={INDIGO} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={grid} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 12 }} dy={8} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: axis, fontSize: 12 }}
          tickFormatter={(v) => formatINR(v, { compact: true })}
          width={64}
        />
        <Tooltip content={<TooltipCard formatter={(v: number) => formatINR(v)} />} cursor={{ stroke: grid }} />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke={INDIGO}
          strokeWidth={2.5}
          fill="url(#rev)"
          dot={false}
          activeDot={{ r: 5, strokeWidth: 2, stroke: surface }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GrowthChart({ data = studentGrowth }: { data?: GrowthPoint[] } = {}) {
  const { axis, grid, surface } = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="stu" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={VIOLET} stopOpacity={0.35} />
            <stop offset="100%" stopColor={VIOLET} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={grid} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 12 }} dy={8} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 12 }} width={40} />
        <Tooltip content={<TooltipCard formatter={(v: number) => formatNumber(v)} />} cursor={{ stroke: grid }} />
        <Area type="monotone" dataKey="students" name="Students" stroke={VIOLET} strokeWidth={2.5} fill="url(#stu)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: surface }} isAnimationActive={false} />
        <Line type="monotone" dataKey="leads" name="Leads" stroke={FUCHSIA} strokeWidth={2} strokeDasharray="4 4" dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function FunnelChartView({ data = leadFunnel }: { data?: typeof leadFunnel } = {}) {
  const { axis } = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <FunnelChart margin={{ top: 8, bottom: 8, left: 40, right: 96 }}>
        <Tooltip content={<TooltipCard formatter={(v: number) => formatNumber(v)} />} />
        <Funnel dataKey="value" data={data} nameKey="stage" isAnimationActive={false}>
          <LabelList position="right" fill={axis} stroke="none" dataKey="stage" fontSize={12} />
          <LabelList position="left" fill={axis} stroke="none" dataKey="value" fontSize={12} className="font-semibold" />
        </Funnel>
      </FunnelChart>
    </ResponsiveContainer>
  );
}

export function PopularityChart({ data = coursePopularity }: { data?: { course: string; enrollments: number }[] } = {}) {
  const { axis, grid } = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }} barSize={18}>
        <defs>
          <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={INDIGO} />
            <stop offset="100%" stopColor={FUCHSIA} />
          </linearGradient>
        </defs>
        <CartesianGrid horizontal={false} stroke={grid} />
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="course" tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 12 }} width={104} />
        <Tooltip content={<TooltipCard formatter={(v: number) => `${formatNumber(v)} learners`} />} cursor={{ fill: grid }} />
        <Bar dataKey="enrollments" name="Enrollments" radius={[6, 6, 6, 6]} fill="url(#bar)" isAnimationActive={false}>
          {data.map((_, i) => (
            <Cell key={i} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Sparkline({ data, color = INDIGO }: { data: number[]; color?: string }) {
  const series = data.map((v, i) => ({ i, v }));
  const id = `spark-${color.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={series} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#${id})`} dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
