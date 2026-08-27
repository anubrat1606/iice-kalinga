"use client";

import * as React from "react";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  RefreshCw,
  Send,
  Wallet,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatINR, cn } from "@/lib/utils";

interface Target {
  studentId: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  batch: string;
  attendance: number;
  feesTotal: number;
  feesPaid: number;
  due: number;
}

type Channel = "both" | "sms" | "email";
type Kind = "attendance" | "fees";

export function AlertsManager() {
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState("");
  const [threshold] = React.useState(75);
  const [lowAttendance, setLowAttendance] = React.useState<Target[]>([]);
  const [feesDue, setFeesDue] = React.useState<Target[]>([]);

  const load = React.useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`/api/admin/alerts?threshold=${threshold}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.message || "Could not load alerts.");
        setLowAttendance([]);
        setFeesDue([]);
        return;
      }
      setLowAttendance(data.lowAttendance ?? []);
      setFeesDue(data.feesDue ?? []);
    } catch {
      setErr("Network error while loading alerts.");
    } finally {
      setLoading(false);
    }
  }, [threshold]);

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Students are scanned live from the roster. Attendance threshold:{" "}
          <span className="font-medium text-foreground">{threshold}%</span>.
        </p>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
        </Button>
      </div>

      {err && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-600 dark:text-amber-400">
          <AlertTriangle className="size-4 shrink-0" /> {err}
        </div>
      )}

      <Tabs defaultValue="attendance">
        <TabsList>
          <TabsTrigger value="attendance">
            <AlertTriangle className="size-4" /> Low Attendance
            <Badge className="ml-1.5 bg-amber-500/15 text-amber-600 border-0 dark:text-amber-400">{lowAttendance.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="fees">
            <Wallet className="size-4" /> Fees Due
            <Badge className="ml-1.5 bg-rose-500/15 text-rose-600 border-0 dark:text-rose-400">{feesDue.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
          <AlertList kind="attendance" loading={loading} targets={lowAttendance} threshold={threshold} onSent={load} />
        </TabsContent>
        <TabsContent value="fees">
          <AlertList kind="fees" loading={loading} targets={feesDue} threshold={threshold} onSent={load} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AlertList({
  kind,
  loading,
  targets,
  threshold,
  onSent,
}: {
  kind: Kind;
  loading: boolean;
  targets: Target[];
  threshold: number;
  onSent: () => void;
}) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [channel, setChannel] = React.useState<Channel>("both");
  const [sending, setSending] = React.useState(false);
  const [result, setResult] = React.useState<{ sent: number; total: number } | null>(null);

  React.useEffect(() => {
    setSelected(new Set());
    setResult(null);
  }, [targets]);

  const allSelected = targets.length > 0 && selected.size === targets.length;
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(targets.map((t) => t.studentId)));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const send = async () => {
    setSending(true);
    setResult(null);
    try {
      const ids = selected.size ? [...selected] : targets.map((t) => t.studentId);
      const res = await fetch("/api/admin/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, channel, threshold, ids }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult({ sent: data.sent ?? 0, total: data.total ?? ids.length });
        onSent();
      } else {
        setResult({ sent: 0, total: 0 });
      }
    } catch {
      setResult({ sent: 0, total: 0 });
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  if (!targets.length) {
    return (
      <Card className="flex flex-col items-center gap-2 py-14 text-center">
        <CheckCircle2 className="size-8 text-success" />
        <p className="font-medium">All clear</p>
        <p className="text-sm text-muted-foreground">
          {kind === "attendance" ? "No students are below the attendance threshold." : "No students have pending fees."}
        </p>
      </Card>
    );
  }

  const count = selected.size || targets.length;

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <label className="flex items-center gap-2 text-sm font-medium">
          <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
          {selected.size ? `${selected.size} selected` : "Select all"}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border p-0.5">
            {(["both", "sms", "email"] as Channel[]).map((c) => (
              <button
                key={c}
                onClick={() => setChannel(c)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                  channel === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {c === "sms" && <MessageSquare className="size-3" />}
                {c === "email" && <Mail className="size-3" />}
                {c === "both" && <BellRing className="size-3" />}
                {c}
              </button>
            ))}
          </div>
          <Button variant="gradient" size="sm" onClick={send} disabled={sending}>
            {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            Send to {count}
          </Button>
        </div>
      </Card>

      {result && (
        <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
          <CheckCircle2 className="size-4 shrink-0" />
          Dispatched to {result.sent} of {result.total} student{result.total === 1 ? "" : "s"}.
          {result.sent === 0 && " (Configure Twilio/SMTP keys to actually deliver.)"}
        </div>
      )}

      <Card className="divide-y divide-border">
        {targets.map((t) => (
          <label key={t.studentId} className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40">
            <Checkbox checked={selected.has(t.studentId)} onCheckedChange={() => toggle(t.studentId)} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-medium">{t.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{t.studentId}</span>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {t.course} · {t.batch || "—"}
              </p>
            </div>
            {kind === "attendance" ? (
              <Badge className="bg-amber-500/15 text-amber-600 border-0 dark:text-amber-400">{t.attendance}%</Badge>
            ) : (
              <div className="text-right">
                <p className="text-sm font-semibold tabular-nums text-rose-600 dark:text-rose-400">{formatINR(t.due)}</p>
                <p className="text-[0.65rem] text-muted-foreground">due</p>
              </div>
            )}
          </label>
        ))}
      </Card>
    </div>
  );
}
