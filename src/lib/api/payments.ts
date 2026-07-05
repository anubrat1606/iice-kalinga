export interface OrderResult {
  ok: boolean;
  demo: boolean;
  orderId: string;
  amount: number;
  currency: string;
  keyId?: string;
  course: string;
  message?: string;
}

export interface VerifyResult {
  ok: boolean;
  enrollmentId?: string;
  receiptNo?: string;
  course?: string;
  amount?: number;
  paidAt?: string;
  credentialsIssued?: boolean;
  studentId?: string;
  password?: string;
  duplicate?: boolean;
  message?: string;
}

export async function createOrder(slug: string): Promise<OrderResult> {
  const res = await fetch("/api/payments/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug }),
  });
  return res.json();
}

export async function verifyPayment(payload: {
  slug: string;
  orderId?: string;
  paymentId?: string;
  signature?: string;
  demo?: boolean;
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
}): Promise<VerifyResult> {
  const res = await fetch("/api/payments/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

/** Lazy-load Razorpay checkout.js (only needed in live mode). */
export function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as any).Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
