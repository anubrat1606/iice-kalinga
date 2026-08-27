"use client";

import * as React from "react";
import { useQueryParamInit } from "@/lib/use-query-param";
import { motion } from "framer-motion";
import {
  Ban,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  Mail,
  MoreHorizontal,
  Phone,
  RotateCcw,
  Search,
  Star,
  Trash2,
  UserCog,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  faculty as seed,
  facultyStatusMeta,
  departments,
  type FacultyRecord,
  type FacultyStatus,
} from "@/data/admin-faculty";
import { fetchFaculty, createFaculty, setFacultyStatus, deleteFaculty } from "@/lib/api/faculty";
import { toCSV, downloadCSV } from "@/lib/export";
import { initials, cn } from "@/lib/utils";

export function FacultyManager() {
  const [data, setData] = React.useState<FacultyRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  useQueryParamInit(setQuery);
  const [filter, setFilter] = React.useState<FacultyStatus | "all">("all");
  const [detailId, setDetailId] = React.useState<string | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [addOpen, setAddOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetchFaculty()
      .then((rows) => {
        if (active) {
          setData(rows);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setData(seed);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = data.filter((f) => {
    const q = query.trim().toLowerCase();
    const mStatus = filter === "all" || f.status === filter;
    const mQuery = !q || f.name.toLowerCase().includes(q) || f.email.toLowerCase().includes(q) || f.department.toLowerCase().includes(q) || f.id.toLowerCase().includes(q);
    return mStatus && mQuery;
  });

  const stats = React.useMemo(() => {
    const active = data.filter((f) => f.status === "active").length;
    const avg = data.length ? (data.reduce((s, f) => s + f.rating, 0) / data.length).toFixed(1) : "0.0";
    return [
      { label: "Total faculty", value: String(data.length), tone: "text-foreground" },
      { label: "Active", value: String(active), tone: "text-success" },
      { label: "Suspended", value: String(data.length - active), tone: "text-destructive" },
      { label: "Avg. rating", value: avg, tone: "text-primary" },
    ];
  }, [data]);

  const setStatus = (id: string, status: FacultyStatus) => {
    setData((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
    void setFacultyStatus(id, status);
  };
  const remove = (id: string) => {
    setData((prev) => prev.filter((f) => f.id !== id));
    void deleteFaculty(id);
  };
  const add = (f: FacultyRecord) => {
    setData((prev) => [f, ...prev]);
    setAddOpen(false);
    void createFaculty(f);
  };

  const openDetail = (id: string) => {
    setDetailId(id);
    setDetailOpen(true);
  };
  const detail = data.find((f) => f.id === detailId) ?? null;

  const filters: Array<{ key: FacultyStatus | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "suspended", label: "Suspended" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card-surface p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn("mt-1 font-display text-xl font-bold tabular-nums", s.tone)}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search faculty…" className="pl-10" aria-label="Search faculty" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {filters.map((f) => {
              const active = filter === f.key;
              return (
                <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={cn("relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer", active ? "text-white" : "text-muted-foreground hover:text-foreground")}>
                  {active && <motion.span layoutId="faculty-filter" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {f.label}
                </button>
              );
            })}
          </div>
          <Button
            variant="outline"
            className="shrink-0"
            onClick={() =>
              downloadCSV(
                "iice-faculty",
                toCSV(
                  filtered.map((f) => ({ ...f, courses: f.courses.join("; ") })),
                  [
                    { key: "id", label: "Faculty ID" },
                    { key: "name", label: "Name" },
                    { key: "email", label: "Email" },
                    { key: "phone", label: "Phone" },
                    { key: "department", label: "Department" },
                    { key: "designation", label: "Designation" },
                    { key: "courses", label: "Courses" },
                    { key: "status", label: "Status" },
                    { key: "joined", label: "Joined" },
                    { key: "rating", label: "Rating" },
                  ],
                ),
              )
            }
          >
            <FileSpreadsheet className="size-4" /> Export CSV
          </Button>
          <Button variant="gradient" className="shrink-0" onClick={() => setAddOpen(true)}>
            <UserPlus className="size-4" /> Add faculty
          </Button>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Faculty</th>
                <th className="hidden px-5 py-3 font-medium lg:table-cell">Department</th>
                <th className="hidden px-5 py-3 font-medium xl:table-cell">Designation</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Rating</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="w-10 px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={`sk-${i}`}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Skeleton className="size-9 rounded-full" />
                          <div className="space-y-1.5">
                            <Skeleton className="h-3.5 w-28" />
                            <Skeleton className="h-2.5 w-20" />
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-5 py-3 lg:table-cell"><Skeleton className="h-3 w-24" /></td>
                      <td className="hidden px-5 py-3 xl:table-cell"><Skeleton className="h-3 w-28" /></td>
                      <td className="hidden px-5 py-3 md:table-cell"><Skeleton className="h-3 w-10" /></td>
                      <td className="px-5 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                      <td className="px-5 py-3" />
                    </tr>
                  ))
                : filtered.map((f) => {
                    const meta = facultyStatusMeta[f.status];
                    return (
                      <tr key={f.id} className="transition-colors hover:bg-accent/40">
                        <td className="px-5 py-3">
                          <button onClick={() => openDetail(f.id)} className="flex items-center gap-3 text-left cursor-pointer">
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">{initials(f.name)}</span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium transition-colors hover:text-primary">{f.name}</span>
                              <span className="block truncate font-mono text-xs text-muted-foreground">{f.id}</span>
                            </span>
                          </button>
                        </td>
                        <td className="hidden px-5 py-3 text-muted-foreground lg:table-cell">{f.department}</td>
                        <td className="hidden px-5 py-3 text-muted-foreground xl:table-cell">{f.designation}</td>
                        <td className="hidden px-5 py-3 md:table-cell">
                          <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                            <Star className="size-3.5 fill-warning text-warning" /> {f.rating.toFixed(1)}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", meta.badge)}>
                            <span className={cn("size-1.5 rounded-full", meta.dot)} />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button aria-label={`Actions for ${f.name}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent cursor-pointer">
                                <MoreHorizontal className="size-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openDetail(f.id)}>View profile</DropdownMenuItem>
                              {f.status === "active" ? (
                                <DropdownMenuItem onClick={() => setStatus(f.id, "suspended")}>
                                  <Ban /> Suspend
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => setStatus(f.id, "active")}>
                                  <RotateCcw /> Restore
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem destructive onClick={() => remove(f.id)}>
                                <Trash2 /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <UserCog className="size-9 text-muted-foreground/40" />
            <p className="mt-3 font-medium">No faculty found</p>
            <p className="mt-1 text-sm text-muted-foreground">Add a faculty member or adjust your filters.</p>
          </div>
        )}
      </div>

      <FacultyDetail member={detail} open={detailOpen} onOpenChange={setDetailOpen} onStatus={setStatus} />
      <AddFacultyDialog open={addOpen} onOpenChange={setAddOpen} onAdd={add} />
    </div>
  );
}

function FacultyDetail({
  member,
  open,
  onOpenChange,
  onStatus,
}: {
  member: FacultyRecord | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onStatus: (id: string, s: FacultyStatus) => void;
}) {
  if (!member) return null;
  const meta = facultyStatusMeta[member.status];
  const overview = [
    { label: "Email", value: member.email },
    { label: "Phone", value: member.phone },
    { label: "Department", value: member.department },
    { label: "Designation", value: member.designation },
    { label: "Joined", value: member.joined },
    { label: "Rating", value: `${member.rating.toFixed(1)} ★` },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="space-y-0">
          <div className="flex items-start gap-3.5 pr-8">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-sm font-semibold text-white">{initials(member.name)}</span>
            <div className="min-w-0">
              <SheetTitle className="truncate">{member.name}</SheetTitle>
              <p className="truncate text-sm text-muted-foreground">{member.designation} · {member.department}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", meta.badge)}>
                  <span className={cn("size-1.5 rounded-full", meta.dot)} />
                  {meta.label}
                </span>
                <span className="font-mono text-xs text-muted-foreground">{member.id}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <a href={`mailto:${member.email}`} className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-background/50 py-2.5 text-xs font-medium transition-colors hover:border-primary/30 hover:bg-accent cursor-pointer">
              <Mail className="size-4 text-primary" /> Email
            </a>
            <a href={`tel:${member.phone.replace(/\s/g, "")}`} className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-background/50 py-2.5 text-xs font-medium transition-colors hover:border-primary/30 hover:bg-accent cursor-pointer">
              <Phone className="size-4 text-primary" /> Call
            </a>
          </div>
          <div className="mt-3">
            {member.status === "active" ? (
              <Button variant="outline" size="sm" className="w-full text-destructive hover:text-destructive" onClick={() => onStatus(member.id, "suspended")}>
                <Ban className="size-4" /> Suspend faculty
              </Button>
            ) : (
              <Button variant="outline" size="sm" className="w-full text-success hover:text-success" onClick={() => onStatus(member.id, "active")}>
                <RotateCcw className="size-4" /> Restore faculty
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <Tabs defaultValue="overview">
            <TabsList className="w-full">
              <TabsTrigger value="overview" className="flex-1">Overview</TabsTrigger>
              <TabsTrigger value="courses" className="flex-1">Courses</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-border bg-background/50 p-4">
                {overview.map((o) => (
                  <div key={o.label}>
                    <p className="text-xs text-muted-foreground">{o.label}</p>
                    <p className="mt-0.5 truncate text-sm font-medium">{o.value}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="courses">
              {member.courses.length ? (
                <ul className="space-y-2.5">
                  {member.courses.map((c) => (
                    <li key={c} className="flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3.5">
                      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BookOpen className="size-5" />
                      </span>
                      <p className="text-sm font-medium">{c}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">No courses assigned yet.</p>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function AddFacultyDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAdd: (f: FacultyRecord) => void;
}) {
  const [form, setForm] = React.useState({ name: "", email: "", phone: "", department: departments[0], designation: "Faculty" });
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setForm({ name: "", email: "", phone: "", department: departments[0], designation: "Faculty" });
      setError("");
    }
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    onAdd({
      id: `FAC-${Math.floor(1000 + Math.random() * 8999)}`,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || "—",
      department: form.department,
      designation: form.designation.trim() || "Faculty",
      courses: [],
      status: "active",
      joined: "Today",
      rating: 0,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a faculty member</DialogTitle>
          <DialogDescription>They'll be added as active immediately.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="f-name">Full name</Label>
              <Input id="f-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dr. Meera Nair" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="f-email">Email</Label>
              <Input id="f-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@iice.edu.in" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="f-phone">Phone</Label>
              <Input id="f-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit number" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="f-desig">Designation</Label>
              <Input id="f-desig" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="e.g. Senior Faculty" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="f-dept">Department</Label>
            <select id="f-dept" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15">
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">
              <CheckCircle2 className="size-4" /> Add faculty
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
