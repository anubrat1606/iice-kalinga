"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { PortalNavSection } from "@/config/portal-nav";
import { cn } from "@/lib/utils";

export function SidebarNav({
  sections,
  rootHref,
  collapsed = false,
  onNavigate,
  instanceId = "desktop",
}: {
  sections: PortalNavSection[];
  rootHref: string;
  collapsed?: boolean;
  onNavigate?: () => void;
  instanceId?: string;
}) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === rootHref ? pathname === rootHref : pathname.startsWith(href);

  return (
    <TooltipProvider delayDuration={0}>
      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
        {sections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="px-3 pb-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">
                {section.label}
              </p>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const active = isActive(item.href);
                const content = (
                  <span
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      collapsed && "justify-center px-0",
                      active
                        ? "text-primary"
                        : item.ready
                          ? "text-muted-foreground hover:bg-accent hover:text-foreground"
                          : "cursor-default text-muted-foreground/50",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`portal-active-${instanceId}`}
                        className="absolute inset-0 -z-10 rounded-xl border border-primary/20 bg-primary/10"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    {active && !collapsed && (
                      <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-brand" />
                    )}
                    <item.icon className="size-[1.15rem] shrink-0" />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{item.title}</span>
                        {item.badge && item.ready && (
                          <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[0.65rem] font-semibold text-primary">
                            {item.badge}
                          </span>
                        )}
                        {!item.ready && (
                          <span className="rounded-full border border-border px-1.5 py-0.5 text-[0.6rem] font-medium uppercase tracking-wide text-muted-foreground/60">
                            Soon
                          </span>
                        )}
                      </>
                    )}
                  </span>
                );

                const node = item.ready ? (
                  <Link href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined}>
                    {content}
                  </Link>
                ) : (
                  <div aria-disabled="true">{content}</div>
                );

                return (
                  <li key={item.title}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{node}</TooltipTrigger>
                        <TooltipContent side="right">
                          {item.title}
                          {!item.ready && " · Soon"}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      node
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </TooltipProvider>
  );
}
