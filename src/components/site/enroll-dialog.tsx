"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, BadgeCheck, Download, Loader2, Lock, ShieldCheck } from "lucide-react";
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
import { isEmail } from "@/lib/validation";
import { formatINR } from "@/lib/utils";

interface EnrollCourse {
  slug: string;
  title: string;
  fees: number;
}

type Status = "idle" | "processing" | "success" | "error";

export function EnrollDialog({
  course,
  open,
  onOpenChange,
}: {
  course: EnrollCourse;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<Status>("idle");
  const [error, setError] = React.useState("");
  const [result, setResult] = React.useState<VerifyResult | null>(null);

  React.useEffect(() => {
    if (open) {
      setStatus("idle");
      setError("");
      setResult(null);
    }
  }, [open, course.slug]);

  const fail = (msg: string) => {
    setError(msg);
    setStatus("error");
  };

  const onSuccess = (v: VerifyResult) => {
    if (!v.ok) return fail(v.message || "Payment could not be verified.");
    setResult(v);
    setStatus("success");
  };

  const pay = async () => {
    if (name.trim().length < 2 || !isEmail(email)) {
      setError("Enter your name and a valid email.");
      return;
    }
    setError("");
    setStatus("processing");
    try {
      const order = await createOrder(course.slug);
      if (!order.ok) return fail(order.message || "Could not start payment.");

      if (order.demo) {
        // Simulated gateway (no Razorpay keys configured)
        await new Promise((r) => setTimeout(r, 1700));
        onSuccess(await verifyPayment({ slug: course.slug, demo: true, name, email }));
        return;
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
        prefill: { name, email },
        theme: { color: "#6d5cf0" },
        handler: async (resp: any) => {
          onSuccess(
            await verifyPayment({
              slug: course.slug,
              orderId: resp.razorpay_order_id,
              paymentId: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
              name,
              email,
            }),
          );
        },
        modal: { ondismiss: () => setStatus("idle") },
      });
      rzp.open();
    } catch {
      fail("Something went wrong. Please try again.");
    }
  };

  const downloadReceipt = () => {
    if (!result) return;
    const lines = [
      "IICE KALINGA — PAYMENT RECEIPT",
      "================================",
      `Receipt No:    ${result.receiptNo}`,
      `Enrollment ID: ${result.enrollmentId}`,
      `Course:        ${result.course}`,
      `Student:       ${name}`,
      `Email:         ${email}`,
      `Amount Paid:   ${formatINR(result.amount ?? course.fees)}`,
      `Date:          ${result.paidAt ? new Date(result.paidAt).toLocaleString("en-IN") : "—"}`,
      `Method:        Razorpay`,
      `Status:        PAID`,
      "================================",
      "Thank you for enrolling with IICE Kalinga.",
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.receiptNo}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {status === "success" && result ? (
          <div className="flex flex-col items-center gap-5 py-2 text-center">
            <motion.span
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="inline-flex size-16 items-center justify-center rounded-2xl bg-success/12 text-success"
            >
              <BadgeCheck className="size-8" />
            </motion.span>
            <div>
              <DialogTitle className="text-xl">Enrollment confirmed!</DialogTitle>
              <DialogDescription className="mt-1.5">
                You're enrolled in <span className="font-medium text-foreground">{result.course}</span>.
              </DialogDescription>
            </div>
            <div className="w-full space-y-2.5 rounded-xl border border-border bg-background/50 p-4 text-left text-sm">
              <Row label="Enrollment ID" value={result.enrollmentId!} mono />
              <Row label="Receipt No" value={result.receiptNo!} mono />
              <Row label="Amount paid" value={formatINR(result.amount ?? course.fees)} />
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:flex-row">
              <Button variant="outline" className="flex-1" onClick={downloadReceipt}>
                <Download className="size-4" /> Receipt
              </Button>
              <Button asChild variant="gradient" className="flex-1">
                <Link href="/login">Go to my dashboard</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Enroll in {course.title}</DialogTitle>
              <DialogDescription>Secure your seat — complete your enrollment payment.</DialogDescription>
            </DialogHeader>

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Course fee</span>
                <span className="font-display text-xl font-bold tabular-nums">{formatINR(course.fees)}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="enr-name">Full name</Label>
                <Input id="enr-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ananya Mishra" disabled={status === "processing"} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="enr-email">Email</Label>
                <Input id="enr-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" disabled={status === "processing"} />
              </div>
            </div>

            {error && (
              <p className="flex items-center gap-1.5 text-sm font-medium text-destructive">
                <AlertCircle className="size-4" /> {error}
              </p>
            )}

            <Button variant="gradient" size="lg" onClick={pay} disabled={status === "processing"} className="w-full">
              {status === "processing" ? (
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
        )}
      </DialogContent>
    </Dialog>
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
