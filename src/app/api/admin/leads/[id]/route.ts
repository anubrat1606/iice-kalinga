import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { leadStatusMeta } from "@/data/leads";
import type { LeadStatus } from "@/config/site";

export const runtime = "nodejs";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to update leads." }, { status: 503 });
  }

  const { id } = await params;
  let body: { action?: string; value?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  await connectDB();
  const { Lead } = await import("@/models/Lead");
  const { writeAudit } = await import("@/models/AuditLog");

  const lead = await Lead.findOne({ leadId: id });
  if (!lead) return NextResponse.json({ ok: false, message: "Lead not found." }, { status: 404 });

  switch (body.action) {
    case "status": {
      const next = body.value as LeadStatus;
      if (!next || !leadStatusMeta[next]) {
        return NextResponse.json({ ok: false, message: "Invalid status." }, { status: 400 });
      }
      const prev = lead.status;
      lead.status = next;
      lead.events.unshift({ type: "status", text: `Status changed to ${leadStatusMeta[next].label}`, by: user.name });
      await lead.save();
      await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Lead · ${lead.name}`, field: "Status", before: leadStatusMeta[prev as LeadStatus]?.label, after: leadStatusMeta[next].label });
      break;
    }
    case "assign": {
      const owner = body.value || null;
      lead.assignedTo = owner;
      lead.events.unshift({ type: "assignment", text: owner ? `Assigned to ${owner}` : "Unassigned", by: user.name });
      await lead.save();
      await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Lead · ${lead.name}`, field: "Owner", after: owner ?? "Unassigned" });
      break;
    }
    case "note": {
      if (!body.text?.trim()) return NextResponse.json({ ok: false, message: "Note text required." }, { status: 400 });
      lead.events.unshift({ type: "note", text: body.text.trim(), by: user.name });
      await lead.save();
      break;
    }
    default:
      return NextResponse.json({ ok: false, message: "Unknown action." }, { status: 400 });
  }

  return NextResponse.json({ ok: true, lead });
}
