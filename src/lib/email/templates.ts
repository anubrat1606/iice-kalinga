/** Minimal branded HTML email templates for transactional auth mails. */

function shell(heading: string, body: string, cta: { label: string; href: string }) {
  return `
  <div style="background:#f5f5f7;padding:32px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e6e6ea">
      <div style="background:linear-gradient(135deg,#6d5cf0,#a855f7);padding:24px 32px">
        <span style="color:#ffffff;font-size:18px;font-weight:700;letter-spacing:-0.01em">IICE Kalinga</span>
      </div>
      <div style="padding:32px">
        <h1 style="margin:0 0 12px;font-size:20px;color:#0f172a">${heading}</h1>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#475569">${body}</p>
        <a href="${cta.href}" style="display:inline-block;background:#6d5cf0;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 24px;border-radius:10px">${cta.label}</a>
        <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#94a3b8">If the button doesn't work, copy this link into your browser:<br/><span style="color:#6d5cf0;word-break:break-all">${cta.href}</span></p>
      </div>
      <div style="padding:16px 32px;border-top:1px solid #f1f1f4">
        <p style="margin:0;font-size:11px;color:#94a3b8">IICE Kalinga · Institute of Excellence. If you didn't request this, you can safely ignore this email.</p>
      </div>
    </div>
  </div>`;
}

export function resetPasswordEmail(link: string) {
  return {
    subject: "Reset your IICE Kalinga password",
    html: shell(
      "Reset your password",
      "We received a request to reset your password. This link expires in 30 minutes for your security.",
      { label: "Reset password", href: link },
    ),
  };
}

export function verifyEmailEmail(link: string) {
  return {
    subject: "Verify your IICE Kalinga email",
    html: shell(
      "Confirm your email address",
      "Welcome to IICE Kalinga! Please confirm your email address to activate your account. This link expires in 24 hours.",
      { label: "Verify email", href: link },
    ),
  };
}
