import { cn } from "@/lib/utils";

const RED = "#C8161C";
const GOLD = "#EFC03A";
const NAVY = "#1B357E";

/**
 * The IICE badge: a red "IICE" tile stacked over a gold
 * "COMPUTER & MANAGEMENT" bar — matching the institute signboard.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      width="46"
      height="40"
      viewBox="0 0 46 40"
      className={cn("shrink-0", className)}
      role="img"
      aria-label="IICE Computer & Management"
    >
      {/* Red IICE tile */}
      <rect x="0" y="0" width="46" height="27" rx="4.5" fill={RED} />
      <text
        x="23"
        y="19.5"
        fontFamily="'Arial Black', Arial, sans-serif"
        fontSize="15"
        fontWeight="900"
        fill="#ffffff"
        textAnchor="middle"
        letterSpacing="0.5"
      >
        IICE
      </text>
      {/* Gold sub-bar */}
      <rect x="2" y="30" width="42" height="9.5" rx="2" fill={GOLD} />
      <text
        x="23"
        y="36.5"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="3.6"
        fontWeight="700"
        fill="#1a1a1a"
        textAnchor="middle"
        textLength="39"
        lengthAdjust="spacingAndGlyphs"
      >
        COMPUTER &amp; MANAGEMENT
      </text>
    </svg>
  );
}

export function Logo({
  className,
  withWordmark = true,
}: {
  className?: string;
  withWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark />
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className="text-[1.45rem] font-bold leading-none tracking-[0.04em]"
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              color: NAVY,
              textShadow: "1px 1px 0 rgba(0,0,0,0.10)",
            }}
          >
            KALINGA
          </span>
          {/* Double underline rule, echoing the signboard */}
          <span className="mt-[3px] flex flex-col gap-[2px]">
            <span className="h-[2px] w-full rounded-full" style={{ background: NAVY }} />
            <span className="h-[2px] w-full rounded-full" style={{ background: NAVY }} />
          </span>
        </span>
      )}
    </span>
  );
}
