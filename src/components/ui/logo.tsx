import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-9 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-glow-sm",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
        <path
          d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z"
          fill="currentColor"
          fillOpacity="0.95"
        />
        <path
          d="M6.5 11v4.2c0 .6.32 1.15.85 1.43C8.78 17.4 10.3 18 12 18s3.22-.6 4.65-1.37c.53-.28.85-.83.85-1.43V11"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        <path d="M20 7.5V13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Logo({ className, withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.05rem] font-bold tracking-tight">
            IICE <span className="text-gradient">Kalinga</span>
          </span>
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Institute of Excellence
          </span>
        </span>
      )}
    </span>
  );
}
