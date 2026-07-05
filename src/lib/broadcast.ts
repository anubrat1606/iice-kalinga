/**
 * Bulk announcements — send a free-form message to a targeted slice of the
 * student roster (by course and/or batch session) over SMS + email.
 *
 * Recipient resolution and sending are split so the admin UI can preview the
 * audience size before anything is dispatched. Callers connect the DB first.
 */

export type Session = "all" | "morning" | "afternoon";
export type BroadcastChannel = "sms" | "email" | "both";

export interface Recipient {
  studentId: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  batch: string;
}

export interface ResolveFilter {
  course?: string; // exact course title, or empty/"all" for every course
  session?: Session;
}

function matchesSession(batch: string, session: Session) {
  if (!session || session === "all") return true;
  return (batch || "").toLowerCase().includes(session);
}

/** Active students matching the course + session filter. */
export async function resolveRecipients(filter: ResolveFilter): Promise<Recipient[]> {
  const { Student } = await import("@/models/Student");
  const course = (filter.course || "").trim();
  const query: Record<string, unknown> = { status: "active" };
  if (course && course !== "all") query.course = course;

  const docs = await Student.find(query).lean();
  return (docs as any[])
    .filter((s) => matchesSession(s.batch || "", filter.session || "all"))
    .map((s) => ({
      studentId: s.studentId,
      name: s.name,
      email: s.email || "",
      phone: s.phone || "",
      course: s.course || "",
      batch: s.batch || "",
    }));
}

export interface BroadcastOutcome {
  studentId: string;
  sms: boolean;
  email: boolean;
}

/** Send a message to the resolved recipients over the chosen channel(s). */
export async function sendBroadcast(
  recipients: Recipient[],
  opts: { channel: BroadcastChannel; subject: string; message: string },
): Promise<BroadcastOutcome[]> {
  const { sendSMS, sendEmail } = await import("@/lib/notifications");
  const wantSms = opts.channel === "sms" || opts.channel === "both";
  const wantEmail = opts.channel === "email" || opts.channel === "both";
  const subject = opts.subject?.trim() || "A message from IICE Kalinga";
  const safeHtml = opts.message
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
  const html = `${safeHtml}<p style="color:#888;margin-top:16px">— IICE Kalinga · Bhilai, Chhattisgarh 490006</p>`;

  const out: BroadcastOutcome[] = [];
  for (const r of recipients) {
    const [smsRes, emailRes] = await Promise.allSettled([
      wantSms && r.phone ? sendSMS(r.phone, opts.message) : Promise.resolve({ ok: false, skipped: true }),
      wantEmail && r.email ? sendEmail(r.email, subject, html) : Promise.resolve({ ok: false, skipped: true }),
    ]);
    out.push({
      studentId: r.studentId,
      sms: smsRes.status === "fulfilled" && (smsRes.value as any)?.ok === true,
      email: emailRes.status === "fulfilled" && (emailRes.value as any)?.ok === true,
    });
  }
  return out;
}
