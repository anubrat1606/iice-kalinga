"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  IndianRupee,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { Sparkline } from "@/components/admin/charts";
import { formatINR } from "@/lib/utils";
import { cn } from "@/lib/utils";

export interface Kpi {
  key: string;
  label: string;
  value: number;
  delta: number;
  trend: "up" | "down";
  spark: number[];
  format: "number" | "currency";
}

const iconMap: Record<string, LucideIcon> = {
  students: Users,
  active: UserCheck,
  revenue: IndianRupee,
  leads: TrendingUp,
  courses: BookOpen,
  exams: GraduationCap,
};

export function KpiCard({ item, index = 0 }: { item: Kpi; index?: number }) {
  const up = item.trend === "up";
  const Icon = iconMap[item.key] ?? Users;
  const { resolvedTheme } = useTheme();
  const [sparkColor, setSparkColor] = React.useState(
    up ? "hsl(250 84% 62%)" : "hsl(0 72% 58%)",
  );
  React.useEffect(() => {
    const token = getComputedStyle(document.documentElement)
      .getPropertyValue(up ? "--primary" : "--destructive")
      .trim();
    if (token) setSparkColor(`hsl(${token})`);
  }, [up, resolvedTheme]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="group card-surface relative overflow-hidden p-5 transition-shadow hover:shadow-soft-md"
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
          <Icon className="size-5" />
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
            up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive",
          )}
        >
          {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
          {Math.abs(item.delta)}%
        </span>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">{item.label}</p>
      <div className="mt-1 font-display text-2xl font-bold tracking-tight tabular-nums lg:text-[1.7rem]">
        {item.format === "currency" ? (
          formatINR(item.value, { compact: true })
        ) : (
          <CountUp to={item.value} />
        )}
      </div>

      <div className="mt-3 -mx-1">
        <Sparkline data={item.spark} color={sparkColor} />
      </div>
    </motion.div>
  );
}
