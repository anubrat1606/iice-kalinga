/**
 * Notification senders for WhatsApp (Cloud API), SMS (Twilio) and Email (SMTP).
 *
 * Each sender is environment-guarded: if the relevant credentials are not set,
 * it resolves to { skipped: true } instead of throwing. This keeps local
 * development frictionless while the same code activates in production the
 * moment the corresponding environment variables are provided.
 */

type SendResult = { ok: boolean; skipped?: boolean; error?: string };

const env = (key: string) => process.env[key]?.trim() || "";

export async function sendWhatsApp(to: string, body: string): Promise<SendResult> {
  const token = env("WHATSAPP_ACCESS_TOKEN");
  const phoneId = env("WHATSAPP_PHONE_NUMBER_ID");
  if (!token || !phoneId) return { ok: false, skipped: true };

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: to.replace(/\D/g, ""),
          type: "text",
          text: { body },
        }),
      },
    );
    if (!res.ok) return { ok: false, error: `WhatsApp ${res.status}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function sendSMS(to: string, body: string): Promise<SendResult> {
  const sid = env("TWILIO_ACCOUNT_SID");
  const auth = env("TWILIO_AUTH_TOKEN");
  const from = env("TWILIO_FROM_NUMBER");
  if (!sid || !auth || !from) return { ok: false, skipped: true };

  try {
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${auth}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ To: to, From: from, Body: body }),
      },
    );
    if (!res.ok) return { ok: false, error: `Twilio ${res.status}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
): Promise<SendResult> {
  // Env-guarded: with no SMTP_* configured this resolves to { skipped: true } so
  // local/demo flows stay non-blocking. The moment SMTP creds exist it sends for real.
  const host = env("SMTP_HOST");
  const user = env("SMTP_USER");
  if (!host || !user) return { ok: false, skipped: true };

  try {
    const nodemailer = (await import("nodemailer")).default;
    const port = Number(env("SMTP_PORT")) || 587;
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass: env("SMTP_PASSWORD") },
    });
    await transport.sendMail({ from: env("EMAIL_FROM") || user, to, subject, html });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function adminWhatsAppNumbers(): string[] {
  return env("ADMIN_WHATSAPP_NUMBERS")
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);
}
