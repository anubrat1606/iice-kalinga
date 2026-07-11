"use client";

import * as React from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Logo, LogoMark } from "@/components/ui/logo";
import { SidebarNav } from "@/components/admin/sidebar-nav";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function AdminShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: { name: string; email: string; role: string; initials: string };
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const saved = localStorage.getItem("admin-sidebar-collapsed");
    if (saved === "1") setCollapsed(true);
  }, []);

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem("admin-sidebar-collapsed", c ? "0" : "1");
      return !c;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-dvh bg-muted/30">
      {/* Desktop sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 276 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border bg-card lg:flex"
      >
        <div className={cn("flex h-16 items-center border-b border-border px-4", collapsed && "justify-center px-0")}>
          <Link href="/admin" aria-label="IICE Kalinga admin">
            {collapsed ? <LogoMark /> : <Logo />}
          </Link>
        </div>
        <SidebarNav collapsed={collapsed} />
        {!collapsed && (
          <div className="m-3 rounded-2xl border border-primary/20 bg-gradient-brand-soft p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="size-4 text-primary" /> Need a hand?
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Browse the admin guide or contact platform support.
            </p>
            <button className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 cursor-pointer">
              View docs
            </button>
          </div>
        )}
      </motion.aside>

      {/* Mobile drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="h-16 justify-center py-0">
            <SheetTitle>
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <SidebarNav instanceId="mobile" onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Content */}
      <div
        className={cn(
          "flex min-h-dvh flex-col transition-[padding] duration-300 ease-out-expo",
          collapsed ? "lg:pl-[76px]" : "lg:pl-[276px]",
        )}
      >
        <AdminTopbar
          onOpenMobile={() => setMobileOpen(true)}
          onToggleCollapse={toggle}
          collapsed={collapsed}
          user={user}
        />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
    </MotionConfig>
  );
}
