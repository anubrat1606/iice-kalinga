import { cn } from "@/lib/utils";

export function ChartCard({
  title,
  description,
  action,
  legend,
  height = 288,
  className,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  legend?: React.ReactNode;
  height?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("card-surface p-5", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {legend && <div className="mt-3 flex flex-wrap items-center gap-4">{legend}</div>}
      <div className="mt-4" style={{ height }}>
        {children}
      </div>
    </div>
  );
}

export function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className="size-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}
