"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Check, CheckCheck, Clock, Loader2, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { programs, SHIFTS, type Shift } from "@/data/programs";
import { fetchRoster, saveAttendance, type AttendanceStatus, type RosterRow } from "@/lib/api/attendance";
import { initials, cn } from "@/lib/utils";

const options: { key: AttendanceStatus; label: string; icon: React.ComponentType<{ className?: string }>; active: string }[] = [
  { key: "present", label: "Present", icon: Check, active: "bg-success text-white" },
  { key: "late", label: "Late", icon: Clock, active: "bg-warning text-white" },
  { key: "absent", label: "Absent", icon: X, active: "bg-destructive text-white" },
];

const todayStr = () => new Date().toISOString().slice(0, 10);

export function AttendanceMarker() {
  const [programSlug, setProgramSlug] = React.useState(programs[0].slug);
  const [shift, setShift] = React.useState<Shift>("Morning");
  const [date, setDate] = React.useState(todayStr());
  const [roster, setRoster] = React.useState<RosterRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [msg, setMsg] = React.useState("");

  const program = programs.find((p) => p.slug === programSlug) ?? programs[0];
  const batchId = `${programSlug}__${shift.toLowerCase()}`;

  const load = React.useCallback(async () => {
    setLoading(true);
    setSaved(false);
    setMsg("");
    const res = await fetchRoster(batchId, date);
    setRoster(res.ok && res.roster ? res.roster : []);
    if (!res.ok) setMsg(res.message || "Couldn't load the roster.");
    setLoading(false);
  }, [batchId, date]);

  React.useEffect(() => {
    load();
  }, [load]);

  const counts = React.useMemo(() => {
    const c = { present: 0, late: 0, absent: 0 };
    roster.forEach((r) => (c[r.status] += 1));
    return c;
  }, [roster]);

  const setStatus = (id: string, status: AttendanceStatus) => {
    setRoster((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    setSaved(false);
  };
  const markAll = () => {
    setRoster((prev) => prev.map((r) => ({ ...r, status: "present" as AttendanceStatus })));
    setSaved(false);
  };

  const save = async () => {
    if (!roster.length) return;
    setSaving(true);
    setMsg("");
    const res = await saveAttendance({
      batch: batchId,
      date,
      records: roster.map((r) => ({ student: r.id, status: r.status })),
    });
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      setRoster((prev) => prev.map((r) => ({ ...r, saved: true })));
      window.setTimeout(() => setSaved(false), 4000);
    } else {
      setMsg(res.message || "Couldn't save attendance.");
    }
  };

  const selectCls =
    "h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="card-surface grid gap-4 p-5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Program</label>
          <select value={programSlug} onChange={(e) => setProgramSlug(e.target.value)} className={selectCls}>
            {programs.map((p) => (
              <option key={p.slug} value={p.slug}>{p.title}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Batch</label>
          <div className="flex items-center gap-1 rounded-xl border border-input bg-background/60 p-1">
            {SHIFTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShift(s)}
                className={cn(
                  "relative flex-1 rounded-lg py-2 text-sm font-medium transition-colors cursor-pointer",
                  shift === s ? "text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {shift === s && (
                  <motion.span layoutId="att-shift" className="absolute inset-0 -z-10 rounded-lg bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Date</label>
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input type="date" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} className={cn(selectCls, "pl-9")} />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{program.title}</span> · {shift} batch
        </p>
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/12 px-2.5 py-1 font-medium text-success">{counts.present} present</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/12 px-2.5 py-1 font-medium text-warning">{counts.late} late</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/12 px-2.5 py-1 font-medium text-destructive">{counts.absent} absent</span>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-border p-4">
          <p className="text-sm font-medium">
            {loading ? "Loading…" : `${roster.length} student${roster.length === 1 ? "" : "s"}`}
            <span className="text-muted-foreground"> · {new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}</span>
          </p>
          <Button variant="outline" size="sm" onClick={markAll} disabled={loading || !roster.length}>
            <CheckCheck className="size-4" /> Mark all present
          </Button>
        </div>

        {loading ? (
          <ul className="divide-y divide-border">
            {Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-1.5"><Skeleton className="h-3.5 w-32" /><Skeleton className="h-2.5 w-20" /></div>
                <Skeleton className="h-9 w-28 rounded-xl" />
              </li>
            ))}
          </ul>
        ) : roster.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-14 text-center text-muted-foreground">
            <Users className="size-7" />
            <p className="text-sm">{msg || "No students enrolled in this batch yet."}</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {roster.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">{initials(s.name)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{s.roll}{s.saved && <span className="ml-1.5 text-success">· saved</span>}</p>
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-border bg-background/50 p-1">
                  {options.map((o) => {
                    const active = s.status === o.key;
                    return (
                      <button
                        key={o.key}
                        type="button"
                        onClick={() => setStatus(s.id, o.key)}
                        aria-label={`${s.name}: ${o.label}`}
                        aria-pressed={active}
                        title={o.label}
                        className={cn("inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors cursor-pointer", active ? o.active : "hover:bg-accent")}
                      >
                        <o.icon className="size-4" />
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between gap-4 border-t border-border p-4">
          <AnimatePresence mode="wait">
            {saved ? (
              <motion.p key="saved" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
                <Check className="size-4" /> Saved for {roster.length} students
              </motion.p>
            ) : msg && roster.length ? (
              <motion.p key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm font-medium text-destructive">{msg}</motion.p>
            ) : (
              <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-muted-foreground">Set a status for each student, then save.</motion.p>
            )}
          </AnimatePresence>
          <Button variant="gradient" onClick={save} disabled={saving || loading || !roster.length}>
            {saving ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : "Save attendance"}
          </Button>
        </div>
      </div>
    </div>
  );
}
