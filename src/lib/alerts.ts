/**
 * Automated student alerts — low attendance and pending fees.
 *
 * `computeAlerts` reads the student roster and returns who qualifies; `sendAlerts`
 * dispatches the messages over SMS + email. Used by the admin Alerts panel (manual
 * / preview) and the scheduled cron endpoint (hands-off). Callers connect the DB.
 */

import { formatINR } from "@/lib/utils";

export const DEFAULT_ATTENDANCE_THRESHOLD = 75;

export interface AlertTarget {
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

export interface AlertBuckets {
  lowAttendance: AlertTarget[];
  feesDue: AlertTarget[];
  threshold: number;
}

function toTarget(s: any): AlertTarget {
  const feesTotal = s.feesTotal || 0;
  const feesPaid = s.feesPaid || 0;
  return {
    studentId: s.studentId,
    name: s.name,
    email: s.email || "",
    phone: s.phone || "",
    course: s.course || "",
    batch: s.batch || "",
    attendance: s.attendance ?? 100,
    feesTotal,
    feesPaid,
    due: Math.max(0, feesTotal - feesPaid),
  };
}

/** Scan active students and bucket those needing an attendance or fee nudge. */
export async function computeAlerts(threshold = DEFAULT_ATTENDANCE_THRESHOLD): Promise<AlertBuckets> {
  const { Student } = await import("@/models/Student");
  const students = await Student.find({ status: "active" }).lean();
  const targets = students.map(toTarget);
  return {
    threshold,
    lowAttendance: targets.filter((t) => t.attendance < threshold),
    feesDue: targets.filter((t) => t.due > 0),
  };
}

const LOGIN_URL = "https://iicekalinga.edu.in/login";

function attendanceMessages(t: AlertTarget, threshold: number) {
  const sms = `IICE Kalinga: Hi ${t.name.split(" ")[0]}, your attendance is ${t.attendance}% — below the ${threshold}% required for ${t.course}. Please attend regularly. Portal: ${LOGIN_URL}`;
  const html = `<p>Dear ${t.name},</p><p>Our records show your attendance in <strong>${t.course}</strong> is currently <strong>${t.attendance}%</strong>, which is below the required <strong>${threshold}%</strong>.</p><p>Consistent attendance is essential to stay eligible for examinations and certification. Please make sure to attend your upcoming classes.</p><p>You can review your attendance anytime on the <a href="${LOGIN_URL}">student portal</a>.</p><p>— IICE Kalinga · Bhilai, Chhattisgarh 490006</p>`;
  return { sms, subject: "Low Attendance Notice — IICE Kalinga", html };
}

function feesMessages(t: AlertTarget) {
  const sms = `IICE Kalinga: Hi ${t.name.split(" ")[0]}, a fee of ${formatINR(t.due)} is pending for ${t.course}. Kindly clear it at your earliest. Portal: ${LOGIN_URL}`;
  const html = `<p>Dear ${t.name},</p><p>This is a friendly reminder that a fee balance of <strong>${formatINR(t.due)}</strong> is pending for your enrolment in <strong>${t.course}</strong> (paid ${formatINR(t.feesPaid)} of ${formatINR(t.feesTotal)}).</p><p>Please clear the outstanding amount at your earliest convenience to avoid any interruption to your studies and certification.</p><p>You can view your fee statement on the <a href="${LOGIN_URL}">student portal</a> or pay at the institute.</p><p>— IICE Kalinga · Bhilai, Chhattisgarh 490006</p>`;
  return { sms, subject: "Pending Fee Reminder — IICE Kalinga", html };
}

export type AlertKind = "attendance" | "fees";
export type AlertChannel = "sms" | "email" | "both";

export interface SendOutcome {
  studentId: string;
  name: string;
  sms: boolean;
  email: boolean;
}

/** Dispatch alerts to the given targets over the chosen channel(s). */
export async function sendAlerts(
  kind: AlertKind,
  targets: AlertTarget[],
  channel: AlertChannel = "both",
  threshold = DEFAULT_ATTENDANCE_THRESHOLD,
): Promise<SendOutcome[]> {
  const { sendSMS, sendEmail } = await import("@/lib/notifications");
  const wantSms = channel === "sms" || channel === "both";
  const wantEmail = channel === "email" || channel === "both";

  const results: SendOutcome[] = [];
  for (const t of targets) {
    const msg = kind === "attendance" ? attendanceMessages(t, threshold) : feesMessages(t);
    const [smsRes, emailRes] = await Promise.allSettled([
      wantSms && t.phone ? sendSMS(t.phone, msg.sms) : Promise.resolve({ ok: false, skipped: true }),
      wantEmail && t.email ? sendEmail(t.email, msg.subject, msg.html) : Promise.resolve({ ok: false, skipped: true }),
    ]);
    results.push({
      studentId: t.studentId,
      name: t.name,
      sms: smsRes.status === "fulfilled" && (smsRes.value as any)?.ok === true,
      email: emailRes.status === "fulfilled" && (emailRes.value as any)?.ok === true,
    });
  }
  return results;
}
