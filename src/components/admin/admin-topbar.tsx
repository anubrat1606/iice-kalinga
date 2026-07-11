"use client";

import Link from "next/link";
import {
  Bell,
  ChevronsLeft,
  LogOut,
  Menu,
  PanelLeft,
  Settings,
  SquareArrowOutUpRight,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { CommandPalette } from "@/components/admin/command-palette";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAndRedirect } from "@/lib/auth/logout-client";
import { cn } from "@/lib/utils";

const notifications = [
  { id: "n1", title: "New lead assigned", desc: "Madhusmita Behera · Fintech", tone: "bg-info", at: "3m" },
  { id: "n2", title: "Payment received", desc: "₹64,000 · Full-Stack Dev", tone: "bg-success", at: "26m" },
  { id: "n3", title: "Follow-up due", desc: "Soumya Ranjan · 11:00 AM", tone: "bg-warning", at: "1h" },
];

export function AdminTopbar({
  onOpenMobile,
  onToggleCollapse,
  collapsed,
  user,
}: {
  onOpenMobile: () => void;
  onToggleCollapse: () => void;
  collapsed: boolean;
  user?: { name: string; email: string; role: string; initials: string };
}) {
  const displayName = user?.name ?? "Admin";
  const displayEmail = user?.email ?? "admin@iice.dev";
  const displayRole = user?.role ?? "Admin";
  const displayInitials = user?.initials ?? "AD";
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-xl backdrop-saturate-150 lg:px-6">
      <button
        type="button"
        onClick={onOpenMobile}
        aria-label="Open menu"
        className="inline-flex size-11 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-accent lg:hidden cursor-pointer"
      >
        <Menu className="size-5" />
      </button>

      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="hidden size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-accent lg:inline-flex cursor-pointer"
      >
        {collapsed ? <PanelLeft className="size-[1.1rem]" /> : <ChevronsLeft className="size-[1.1rem]" />}
      </button>

      <CommandPalette />

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Notifications"
              className="relative inline-flex size-10 items-center justify-center rounded-xl border border-border bg-background/50 text-foreground transition-colors hover:bg-accent cursor-pointer"
            >
              <Bell className="size-[1.15rem]" />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive ring-2 ring-background" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="text-sm font-semibold">Notifications</span>
              <span className="text-xs text-primary">Mark all read</span>
            </div>
            <DropdownMenuSeparator />
            {notifications.map((n) => (
              <DropdownMenuItem key={n.id} className="items-start gap-3 py-2.5">
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.tone)} />
                <span className="flex-1">
                  <span className="block text-sm font-medium text-foreground">{n.title}</span>
                  <span className="block text-xs text-muted-foreground">{n.desc}</span>
                </span>
                <span className="text-xs text-muted-foreground">{n.at}</span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center text-sm font-medium text-primary">
              View all activity
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="flex items-center gap-2.5 rounded-xl border border-border bg-background/50 py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-accent cursor-pointer">
              <Avatar className="size-7">
                <AvatarFallback className="text-[0.7rem]">{displayInitials}</AvatarFallback>
              </Avatar>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-tight">{displayName}</span>
                <span className="block text-[0.7rem] leading-tight text-muted-foreground">{displayRole}</span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <span className="block text-sm font-semibold text-foreground">{displayName}</span>
              <span className="block font-normal text-muted-foreground">{displayEmail}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserRound /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings /> Settings
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/">
                <SquareArrowOutUpRight /> View public site
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onSelect={() => logoutAndRedirect()}>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
