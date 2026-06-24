"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Loader2, PartyPopper, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { courses } from "@/data/courses";
import { validateInquiry, type InquiryInput } from "@/lib/validation";
import { cn } from "@/lib/utils";

type Errors = Partial<Record<keyof InquiryInput, string>>;
type Status = "idle" | "submitting" | "success" | "error";

const empty: InquiryInput = { name: "", phone: "", email: "", city: "", course: "", message: "" };

export function InquiryForm() {
  const params = useSearchParams();
  const [form, setForm] = React.useState<InquiryInput>(empty);
  const [errors, setErrors] = React.useState<Errors>({});
  const [touched, setTouched] = React.useState<Partial<Record<keyof InquiryInput, boolean>>>({});
  const [status, setStatus] = React.useState<Status>("idle");
  const [serverMsg, setServerMsg] = React.useState("");
  const [leadId, setLeadId] = React.useState("");

  React.useEffect(() => {
    const slug = params.get("course");
    if (slug) {
      const match = courses.find((c) => c.slug === slug);
      if (match) setForm((f) => ({ ...f, course: match.title }));
    }
  }, [params]);

  const update = (key: keyof InquiryInput, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (touched[key]) {
      const { errors: e } = validateInquiry({ ...form, [key]: value });
      setErrors((prev) => ({ ...prev, [key]: e[key] }));
    }
  };

  const blur = (key: keyof InquiryInput) => {
    setTouched((t) => ({ ...t, [key]: true }));
    const { errors: e } = validateInquiry(form);
    setErrors((prev) => ({ ...prev, [key]: e[key] }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { valid, errors: e2 } = validateInquiry(form);
    if (!valid) {
      setErrors(e2);
      setTouched({ name: true, phone: true, email: true, city: true, course: true });
      return;
    }
    setStatus("submitting");
    setServerMsg("");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setServerMsg(data.message || "Something went wrong. Please try again.");
        if (data.errors) setErrors(data.errors);
        return;
      }
      setLeadId(data.leadId);
      setStatus("success");
    } catch {
      setStatus("error");
      setServerMsg("Network error. Please check your connection and try again.");
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="card-surface flex flex-col items-center gap-5 rounded-3xl p-10 text-center"
      >
        <motion.span
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
          className="inline-flex size-16 items-center justify-center rounded-2xl bg-success/12 text-success"
        >
          <PartyPopper className="size-8" />
        </motion.span>
        <div>
          <h3 className="font-display text-2xl font-bold">You're all set!</h3>
          <p className="mt-2 max-w-sm text-muted-foreground">
            Thanks, {form.name.split(" ")[0]}. A counsellor will reach out shortly. We've also
            sent a confirmation to your phone and email.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-background/60 px-5 py-3">
          <p className="text-xs text-muted-foreground">Your reference ID</p>
          <p className="font-mono text-lg font-semibold tracking-wide text-gradient">{leadId}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="gradient">
            <Link href="/courses">Explore more courses</Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setForm(empty);
              setErrors({});
              setTouched({});
              setStatus("idle");
            }}
          >
            Submit another inquiry
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card-surface rounded-3xl p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name" error={touched.name ? errors.name : undefined} required>
          <Input
            id="name"
            value={form.name}
            autoComplete="name"
            placeholder="e.g. Ananya Mishra"
            onChange={(e) => update("name", e.target.value)}
            onBlur={() => blur("name")}
            aria-invalid={!!(touched.name && errors.name)}
          />
        </Field>

        <Field label="Phone number" htmlFor="phone" error={touched.phone ? errors.phone : undefined} required>
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            autoComplete="tel"
            placeholder="10-digit mobile number"
            onChange={(e) => update("phone", e.target.value)}
            onBlur={() => blur("phone")}
            aria-invalid={!!(touched.phone && errors.phone)}
          />
        </Field>

        <Field label="Email address" htmlFor="email" error={touched.email ? errors.email : undefined} required>
          <Input
            id="email"
            type="email"
            inputMode="email"
            value={form.email}
            autoComplete="email"
            placeholder="you@email.com"
            onChange={(e) => update("email", e.target.value)}
            onBlur={() => blur("email")}
            aria-invalid={!!(touched.email && errors.email)}
          />
        </Field>

        <Field label="City" htmlFor="city" error={touched.city ? errors.city : undefined} required>
          <Input
            id="city"
            value={form.city}
            autoComplete="address-level2"
            placeholder="e.g. Bhubaneswar"
            onChange={(e) => update("city", e.target.value)}
            onBlur={() => blur("city")}
            aria-invalid={!!(touched.city && errors.city)}
          />
        </Field>

        <Field
          label="Course interested in"
          htmlFor="course"
          error={touched.course ? errors.course : undefined}
          required
          className="sm:col-span-2"
        >
          <div className="relative">
            <select
              id="course"
              value={form.course}
              onChange={(e) => update("course", e.target.value)}
              onBlur={() => blur("course")}
              aria-invalid={!!(touched.course && errors.course)}
              className={cn(
                "h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 pr-10 text-sm shadow-sm transition-all duration-200",
                "focus-visible:outline-none focus-visible:border-primary/60 focus-visible:ring-4 focus-visible:ring-primary/15",
                form.course ? "text-foreground" : "text-muted-foreground/70",
              )}
            >
              <option value="" disabled>
                Select a course
              </option>
              {courses.map((c) => (
                <option key={c.slug} value={c.title} className="text-foreground">
                  {c.title}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </Field>

        <Field label="Message (optional)" htmlFor="message" className="sm:col-span-2">
          <Textarea
            id="message"
            value={form.message}
            placeholder="Tell us about your goals or any questions you have…"
            onChange={(e) => update("message", e.target.value)}
          />
        </Field>
      </div>

      <AnimatePresence>
        {status === "error" && serverMsg && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-5 flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="size-4 shrink-0" /> {serverMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <CheckCircle2 className="size-4 text-success" />
          Your details are safe with us. No spam, ever.
        </p>
        <Button
          type="submit"
          variant="gradient"
          size="lg"
          disabled={status === "submitting"}
          className="w-full sm:w-auto"
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Submitting…
            </>
          ) : (
            <>
              Submit Inquiry <Send className="size-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  required,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1.5 text-xs font-medium text-destructive"
          >
            <AlertCircle className="size-3.5" /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
