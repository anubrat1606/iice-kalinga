"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Loader2,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createOrder, verifyPayment, loadRazorpay, type VerifyResult } from "@/lib/api/payments";
import { validateInquiry, isEmail } from "@/lib/validation";
import { downloadReceiptPDF } from "@/lib/receipt";
import { formatINR } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface EnrollCourse {
  slug: string;
  title: string;
  fees: number;
}

type Mode = "choose" | "apply" | "pay";
type Status = "idle" | "working" | "success" | "error";

export function EnrollDialog({
  course,
  open,
  onOpenChange,
}: {
  course: EnrollCourse;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [mode, setMode] = React.useState<Mode>("choose");
  const [form, setForm] = React.useState({ name: "", phone: "", email: "", city: "" });
  const [status, setStatus] = React.useState<Status>("idle");
  const [error, setError] = React.useState("");
  const [leadId, setLeadId] = React.useState("");
  const [result, setResult] = React.useState<VerifyResult | null>(null);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setMode("choose");
      setStatus("idle");
      setError("");
      setLeadId("");
      setResult(null);
      setCopied(false);
    }
  }, [open, course.slug]);

  const update = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  // ── Path A: Apply (inquiry → lead) ──
  const submitApply = async () => {
    const payload = { ...form, course: course.title, message: "" };
    const { valid, errors } = validateInquiry(payload);
    if (!valid) {
      setError(errors.name || errors.phone || errors.email || errors.city || "Please check your details.");
      return;
    }
    setError("");
    setStatus("working");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(data.message || "Something went wrong. Please try again.");
        return;
      }
      setLeadId(data.leadId);
      setStatus("success");
    } catch {
      setStatus("error");
      setError("Network error. Please check your connection and try again.");
    }
  };

  // ── Path B: Pay & enrol now (instant credentials) ──
  const fail = (msg: string) => {
    setError(msg);
    setStatus("error");
  };
  const onPaid = (v: VerifyResult) => {
    if (!v.ok) return fail(v.message || "Payment could not be verified.");
    setResult(v);
    setStatus("success");
  };
  const submitPay = async () => {
    if (form.name.trim().length < 2 || !isEmail(form.email) || form.phone.replace(/\D/g, "").length < 10) {
      setError("Enter your name, a valid email and a 10-digit phone.");
      return;
    }
    setError("");
    setStatus("working");
    try {
      const order = await createOrder(course.slug);
      if (!order.ok) return fail(order.message || "Could not start payment.");
      const verifyArgs = { slug: course.slug, name: form.name, email: form.email, phone: form.phone, city: form.city };

      if (order.demo) {
        // No real gateway configured — never fake a payment or enrol for free.
        return fail(
          "Online payment isn't enabled yet. Please use “Apply & talk to a counsellor” — our team will help you complete enrolment and payment.",
        );
      }
      const loaded = await loadRazorpay();
      if (!loaded) return fail("Couldn't reach the payment gateway.");
      const rzp = new (window as any).Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "IICE Kalinga",
        description: course.title,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: "#6d5cf0" },
        handler: async (resp: any) =>
          onPaid(
            await verifyPayment({
              ...verifyArgs,
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
            }),
          ),
        modal: { ondismiss: () => setStatus("idle") },
      });
      rzp.open();
    } catch {
      fail("Something went wrong. Please try again.");
    }
  };

  const copyCreds = async () => {
    if (!result?.studentId) return;
    await navigator.clipboard.writeText(`Roll No: ${result.studentId}\nEmail: ${form.email}\nPassword: ${result.password ?? ""}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const getReceipt = () => {
    if (!result) return;
    downloadReceiptPDF({
      receiptNo: result.receiptNo || "RECEIPT",
      studentName: form.name,
      roll: result.studentId,
      course: result.course || course.title,
      particulars: `${course.title} — enrolment fee`,
      amount: result.amount ?? course.fees,
      date: result.paidAt ? new Date(result.paidAt).toLocaleDateString("en-IN") : "",
      method: "Razorpay",
      status: "PAID",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* ───────── Success: Apply ───────── */}
        {mode === "apply" && status === "success" ? (
          <div className="flex flex-col items-center gap-5 py-2 text-center">
            <SuccessIcon icon={<CheckCircle2 className="size-8" />} />
            <div>
              <DialogTitle className="text-xl">Application received!</DialogTitle>
              <DialogDescription className="mt-1.5">
                Thanks, {form.name.split(" ")[0]}. Our admissions team will review your application for{" "}
                <span className="font-medium text-foreground">{course.title}</span> and contact you shortly.
              </DialogDescription>
            </div>
            <div className="w-full rounded-xl border border-border bg-background/50 px-5 py-3 text-center">
              <p className="text-xs text-muted-foreground">Your reference ID</p>
              <p className="font-mono text-lg font-semibold tracking-wide text-gradient">{leadId}</p>
            </div>
            <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        ) : /* ───────── Success: Pay & enrol ───────── */
        mode === "pay" && status === "success" && result ? (
          <div className="flex flex-col items-center gap-5 py-2 text-center">
            <SuccessIcon icon={<BadgeCheck className="size-8" />} />
            <div>
              <DialogTitle className="text-xl">{result.duplicate ? "Payment received!" : "You're enrolled!"}</DialogTitle>
              <DialogDescription className="mt-1.5">
                {result.duplicate
                  ? "An account already exists for this email — log in or reset your password to continue."
                  : (
                    <>
                      Welcome to <span className="font-medium text-foreground">{result.course}</span>. Your portal login is
                      ready — we&apos;ve emailed and texted it to you too.
                    </>
                  )}
              </DialogDescription>
            </div>

            {!result.duplicate && result.studentId && (
              <div className="w-full space-y-2.5 rounded-xl border border-border bg-background/50 p-4 text-left text-sm">
                <Row label="Roll No" value={result.studentId} mono />
                <Row label="Email" value={form.email} />
                <Row label="Password" value={result.password ?? "—"} mono />
                <Button variant="ghost" size="sm" className="mt-1 w-full" onClick={copyCreds}>
                  <Copy className="size-3.5" /> {copied ? "Copied!" : "Copy login details"}
                </Button>
              </div>
            )}

            <div className="flex w-full flex-col gap-2.5 sm:flex-row">
              <Button variant="outline" className="flex-1" onClick={getReceipt}>
                <Download className="size-4" /> Receipt
              </Button>
              <Button asChild variant="gradient" className="flex-1">
                <Link href="/login">Go to login</Link>
              </Button>
            </div>
          </div>
        ) : /* ───────── Choose path ───────── */
        mode === "choose" ? (
          <>
            <DialogHeader>
              <DialogTitle>Join {course.title}</DialogTitle>
              <DialogDescription>Choose how you&apos;d like to proceed.</DialogDescription>
            </DialogHeader>
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Course fee</span>
                <span className="font-display text-xl font-bold tabular-nums">{formatINR(course.fees)}</span>
              </div>
            </div>
            <div className="grid gap-3">
              <ChoiceCard
                icon={<CreditCard className="size-5" />}
                title="Enrol & pay now"
                desc="Pay the fee and get your portal login instantly."
                accent
                onClick={() => {
                  setStatus("idle");
                  setError("");
                  setMode("pay");
                }}
              />
              <ChoiceCard
                icon={<MessageSquare className="size-5" />}
                title="Apply & talk to a counsellor"
                desc="Submit your details — our team will reach out. No payment now."
                onClick={() => {
                  setStatus("idle");
                  setError("");
                  setMode("apply");
                }}
              />
            </div>
          </>
        ) : (
          /* ───────── Form: Apply or Pay ───────── */
          <>
            <DialogHeader>
              <button
                type="button"
                onClick={() => setMode("choose")}
                className="mb-1 inline-flex w-fit items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" /> Back
              </button>
              <DialogTitle>
                {mode === "pay" ? `Enrol in ${course.title}` : `Apply for ${course.title}`}
              </DialogTitle>
              <DialogDescription>
                {mode === "pay"
                  ? "Pay securely and receive your login the moment payment is confirmed."
                  : "Share your details and our admissions team will reach out. No payment is taken here."}
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Course fee</span>
                <span className="font-display text-xl font-bold tabular-nums">{formatINR(course.fees)}</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="enr-name">Full name</Label>
                <Input id="enr-name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Ananya Mishra" disabled={status === "working"} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="enr-phone">Phone</Label>
                <Input id="enr-phone" type="tel" inputMode="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="10-digit mobile" disabled={status === "working"} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="enr-city">City</Label>
                <Input id="enr-city" value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="e.g. Bhilai" disabled={status === "working"} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="enr-email">Email</Label>
                <Input id="enr-email" type="email" inputMode="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@email.com" disabled={status === "working"} />
              </div>
            </div>

            {error && (
              <p className="flex items-center gap-1.5 text-sm font-medium text-destructive">
                <AlertCircle className="size-4" /> {error}
              </p>
            )}

            {mode === "pay" ? (
              <>
                <Button variant="gradient" size="lg" onClick={submitPay} disabled={status === "working"} className="w-full">
                  {status === "working" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" /> Processing payment…
                    </>
                  ) : (
                    <>
                      <Lock className="size-4" /> Pay {formatINR(course.fees)}
                    </>
                  )}
                </Button>
                <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-success" /> Secured by Razorpay · UPI, cards & net-banking
                </p>
              </>
            ) : (
              <>
                <Button variant="gradient" size="lg" onClick={submitApply} disabled={status === "working"} className="w-full">
                  {status === "working" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" /> Submitting…
                    </>
                  ) : (
                    <>
                      Submit application <Send className="size-4" />
                    </>
                  )}
                </Button>
                <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-success" /> Your details are safe with us. No spam, ever.
                </p>
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SuccessIcon({ icon }: { icon: React.ReactNode }) {
  return (
    <motion.span
      initial={{ scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="inline-flex size-16 items-center justify-center rounded-2xl bg-success/12 text-success"
    >
      {icon}
    </motion.span>
  );
}

function ChoiceCard({
  icon,
  title,
  desc,
  accent,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  accent?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex items-center gap-4 rounded-xl border p-4 text-left transition-all hover:shadow-soft",
        accent ? "border-primary/40 bg-primary/[0.04] hover:border-primary/70" : "border-border hover:border-foreground/30",
      )}
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          accent ? "bg-primary/12 text-primary" : "bg-muted text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <span className="flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{desc}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={mono ? "font-mono font-medium" : "font-medium"}>{value}</span>
    </div>
  );
}
