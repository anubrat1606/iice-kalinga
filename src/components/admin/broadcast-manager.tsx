"use client";

import * as React from "react";
import { AlertTriangle, BellRing, CheckCircle2, Loader2, Mail, MessageSquare, Send, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { courses } from "@/data/courses";
import { cn } from "@/lib/utils";

type Channel = "both" | "sms" | "email";
type Session = "all" | "morning" | "afternoon";

export function BroadcastManager() {
  const [course, setCourse] = React.useState("all");
  const [session, setSession] = React.useState<Session>("all");
  const [channel, setChannel] = React.useState<Channel>("both");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [preview, setPreview] = React.useState<{ count: number; withEmail: number; withPhone: number; sample: string[] } | null>(null);
  const [loadingPreview, setLoadingPreview] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [result, setResult] = React.useState<{ sent: number; total: number } | null>(null);
  const [error, setError] = React.useState("");

  // Re-fetch audience size whenever the filter changes.
  React.useEffect(() => {
    let active = true;
    setLoadingPreview(true);
    const params = new URLSearchParams({ course, session });
    fetch(`/api/admin/broadcast?${params}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        if (d.ok) setPreview({ count: d.count, withEmail: d.withEmail, withPhone: d.withPhone, sample: d.sample ?? [] });
        else setPreview(null);
      })
      .catch(() => active && setPreview(null))
      .finally(() => active && setLoadingPreview(false));
    return () => {
      active = false;
    };
  }, [course, session]);

  const send = async () => {
    setError("");
    setResult(null);
    if (message.trim().length < 3) {
      setError("Please write a message.");
      return;
    }
    if (channel !== "sms" && !subject.trim()) {
      setError("Add an email subject (or switch to SMS only).");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/admin/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course, session, channel, subject, message }),
      });
      const data = await res.json();
      if (res.ok) setResult({ sent: data.sent ?? 0, total: data.total ?? 0 });
      else setError(data.message || "Could not send the announcement.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const audienceLabel =
    (course === "all" ? "All courses" : course) + (session === "all" ? "" : ` · ${session === "morning" ? "Morning" : "Afternoon"}`);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      {/* Composer */}
      <Card className="space-y-5 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bc-course">Course</Label>
            <select
              id="bc-course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="all">All courses</option>
              {courses.map((c) => (
                <option key={c.slug} value={c.title}>
                  {c.stream} — {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bc-session">Batch</Label>
            <select
              id="bc-session"
              value={session}
              onChange={(e) => setSession(e.target.value as Session)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="all">All batches</option>
              <option value="morning">Morning only</option>
              <option value="afternoon">Afternoon only</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Channel</Label>
          <div className="flex w-fit rounded-lg border border-border p-0.5">
            {(["both", "sms", "email"] as Channel[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setChannel(c)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                  channel === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {c === "sms" && <MessageSquare className="size-3.5" />}
                {c === "email" && <Mail className="size-3.5" />}
                {c === "both" && <BellRing className="size-3.5" />}
                {c}
              </button>
            ))}
          </div>
        </div>

        {channel !== "sms" && (
          <div className="space-y-1.5">
            <Label htmlFor="bc-subject">Email subject</Label>
            <Input id="bc-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Holiday notice · Diwali break" maxLength={160} />
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="bc-message">Message</Label>
          <Textarea
            id="bc-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your announcement…"
            rows={6}
            maxLength={1500}
          />
          <p className="text-right text-xs text-muted-foreground">{message.length}/1500</p>
        </div>

        {error && (
          <p className="flex items-center gap-1.5 text-sm font-medium text-destructive">
            <AlertTriangle className="size-4" /> {error}
          </p>
        )}

        {result && (
          <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
            <CheckCircle2 className="size-4 shrink-0" />
            Sent to {result.sent} of {result.total} student{result.total === 1 ? "" : "s"}.
            {result.sent === 0 && result.total > 0 && " (Configure Twilio/SMTP keys to actually deliver.)"}
          </div>
        )}

        <Button variant="gradient" size="lg" className="w-full" onClick={send} disabled={sending || !preview?.count}>
          {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          Send to {preview?.count ?? 0} student{preview?.count === 1 ? "" : "s"}
        </Button>
      </Card>

      {/* Audience preview */}
      <Card className="h-fit space-y-4 p-5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Users className="size-4 text-primary" /> Audience
        </div>
        <div className="rounded-xl border border-border bg-background/50 p-4">
          <p className="text-xs text-muted-foreground">{audienceLabel}</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums">
            {loadingPreview ? <Loader2 className="size-6 animate-spin text-muted-foreground" /> : (preview?.count ?? 0)}
          </p>
          <p className="text-xs text-muted-foreground">active students</p>
        </div>
        {preview && (
          <div className="grid grid-cols-2 gap-3 text-center text-sm">
            <div className="rounded-lg border border-border p-3">
              <p className="font-semibold tabular-nums">{preview.withPhone}</p>
              <p className="text-xs text-muted-foreground">have phone</p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="font-semibold tabular-nums">{preview.withEmail}</p>
              <p className="text-xs text-muted-foreground">have email</p>
            </div>
          </div>
        )}
        {preview && preview.sample.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs text-muted-foreground">Includes</p>
            <div className="flex flex-wrap gap-1.5">
              {preview.sample.map((n) => (
                <span key={n} className="rounded-full bg-muted px-2 py-0.5 text-xs">{n}</span>
              ))}
              {preview.count > preview.sample.length && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  +{preview.count - preview.sample.length} more
                </span>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
