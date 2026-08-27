import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { auditLog as seedLog } from "@/data/admin-audit";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action");
  const q = searchParams.get("q")?.trim().toLowerCase();

  if (isDbConfigured()) {
    await connectDB();
    const { AuditLog } = await import("@/models/AuditLog");
    const filter: Record<string, unknown> = {};
    if (action && action !== "all") filter.action = action;
    if (q) {
      filter.$or = [{ actor: new RegExp(q, "i") }, { target: new RegExp(q, "i") }];
    }
    const docs = await AuditLog.find(filter).sort({ at: -1 }).limit(200).lean();
    return NextResponse.json({ ok: true, source: "db", entries: docs });
  }

  let list = seedLog;
  if (action && action !== "all") list = list.filter((e) => e.action === action);
  if (q) list = list.filter((e) => e.actor.toLowerCase().includes(q) || e.target.toLowerCase().includes(q));
  return NextResponse.json({ ok: true, source: "seed", entries: list });
}
