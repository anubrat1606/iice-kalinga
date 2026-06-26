"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Award,
  Banknote,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  CornerDownLeft,
  FileBarChart,
  GraduationCap,
  Home,
  LayoutDashboard,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { searchEntities, type SearchType } from "@/data/search-index";
import { cn } from "@/lib/utils";

interface Command {
  label: string;
  hint: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Only routes that actually exist — kept in sync with the sidebar's `ready` items.
const commands: Command[] = [
  { label: "Dashboard", hint: "Overview & analytics", href: "/admin", icon: LayoutDashboard },
  { label: "Lead CRM", hint: "Manage admissions pipeline", href: "/admin/leads", icon: Users },
  { label: "Students", hint: "Manage student records", href: "/admin/students", icon: GraduationCap },
  { label: "Faculty", hint: "Manage teaching staff", href: "/admin/faculty", icon: UserCog },
  { label: "Course Management", hint: "Create & edit courses", href: "/admin/courses", icon: BookOpen },
  { label: "Attendance", hint: "Mark & monitor attendance", href: "/admin/attendance", icon: ClipboardCheck },
  { label: "Examinations", hint: "Schedule exams & results", href: "/admin/exams", icon: CalendarCheck },
  { label: "Certificates", hint: "Issue & verify certificates", href: "/admin/certificates", icon: Award },
  { label: "Finance", hint: "Revenue & transactions", href: "/admin/finance", icon: Banknote },
  { label: "Reports", hint: "Export platform data", href: "/admin/reports", icon: FileBarChart },
  { label: "Audit Logs", hint: "Action history", href: "/admin/audit", icon: ScrollText },
  { label: "Settings", hint: "Profile, branches, notifications", href: "/admin/settings", icon: Settings },
  { label: "Security", hint: "Two-factor & sessions", href: "/admin/security", icon: ShieldCheck },
  { label: "Public site", hint: "View the landing page", href: "/", icon: Home },
];

const typeIcon: Record<SearchType, React.ComponentType<{ className?: string }>> = {
  Student: GraduationCap,
  Lead: Users,
  Course: BookOpen,
  Faculty: UserCog,
  Exam: CalendarCheck,
  Certificate: Award,
};

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);

  const q = query.trim().toLowerCase();
  const navResults = React.useMemo(
    () => (q ? commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)) : commands),
    [q],
  );
  const entityResults = React.useMemo(() => (q ? searchEntities(query) : []), [q, query]);

  // Flat list backing keyboard navigation across both sections.
  const flat = React.useMemo(
    () => [
      ...navResults.map((c) => ({ id: `nav-${c.href}`, href: c.href })),
      ...entityResults.map((e) => ({ id: `ent-${e.type}-${e.id}`, href: e.href })),
    ],
    [navResults, entityResults],
  );

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    setActive(0);
  }, [query, open]);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && flat[active]) {
      e.preventDefault();
      go(flat[active].href);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex h-10 w-full items-center gap-2.5 rounded-xl border border-border bg-background/50 px-3 text-sm text-muted-foreground transition-colors hover:border-primary/30 hover:bg-accent md:w-64 cursor-pointer"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search…</span>
        <kbd className="hidden items-center gap-0.5 rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.65rem] font-medium md:inline-flex">
          ⌘K
        </kbd>
      </button>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content
            onKeyDown={onListKey}
            className="fixed left-1/2 top-[18%] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-popover/95 shadow-soft-lg backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            <Dialog.Title className="sr-only">Command palette</Dialog.Title>
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search className="size-4 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, students, leads, courses…"
                role="combobox"
                aria-expanded
                aria-controls="cmdk-list"
                aria-label="Search pages and records"
                aria-activedescendant={flat[active]?.id}
                className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.65rem] text-muted-foreground">
                ESC
              </kbd>
            </div>
            <ul id="cmdk-list" role="listbox" aria-label="Results" className="max-h-[22rem] overflow-y-auto p-2">
              {flat.length === 0 && (
                <li className="px-3 py-8 text-center text-sm text-muted-foreground">No results for “{query}”</li>
              )}

              {navResults.length > 0 && <SectionLabel>{q ? "Pages" : "Jump to"}</SectionLabel>}
              {navResults.map((c, i) => (
                <li key={`nav-${c.href}`}>
                  <button
                    type="button"
                    id={`nav-${c.href}`}
                    role="option"
                    aria-selected={i === active}
                    tabIndex={-1}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(c.href)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors cursor-pointer",
                      i === active ? "bg-accent text-foreground" : "text-muted-foreground",
                    )}
                  >
                    <span className="inline-flex size-8 items-center justify-center rounded-lg bg-muted text-primary">
                      <c.icon className="size-4" />
                    </span>
                    <span className="flex-1">
                      <span className="block font-medium text-foreground">{c.label}</span>
                      <span className="block text-xs text-muted-foreground">{c.hint}</span>
                    </span>
                    {i === active && <CornerDownLeft className="size-4 text-muted-foreground" />}
                  </button>
                </li>
              ))}

              {entityResults.length > 0 && <SectionLabel>Records</SectionLabel>}
              {entityResults.map((e, j) => {
                const idx = navResults.length + j;
                const Icon = typeIcon[e.type];
                return (
                  <li key={`ent-${e.type}-${e.id}`}>
                    <button
                      type="button"
                      id={`ent-${e.type}-${e.id}`}
                      role="option"
                      aria-selected={idx === active}
                      tabIndex={-1}
                      onMouseEnter={() => setActive(idx)}
                      onClick={() => go(e.href)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors cursor-pointer",
                        idx === active ? "bg-accent text-foreground" : "text-muted-foreground",
                      )}
                    >
                      <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-foreground">{e.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">{e.subtitle}</span>
                      </span>
                      <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[0.65rem] font-medium text-muted-foreground">
                        {e.type}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <li role="presentation" className="px-3 pb-1 pt-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground/60">
      {children}
    </li>
  );
}
