import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { siteConfig } from "@/config/site";
import { branchesSeed, defaultNotificationMatrix } from "@/data/admin-settings";

export const runtime = "nodejs";

const defaults = {
  general: {
    name: siteConfig.name,
    tagline: siteConfig.tagline,
    email: siteConfig.contact.email,
    phone: siteConfig.contact.phone,
    address: siteConfig.contact.address,
    academicYear: "2025 – 26",
  },
  branches: branchesSeed,
  notifications: defaultNotificationMatrix,
};

export async function GET() {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (!isDbConfigured()) {
    return NextResponse.json({ ok: true, source: "seed", settings: defaults });
  }

  await connectDB();
  const { Settings } = await import("@/models/Settings");
  let doc = (await Settings.findOne({ key: "singleton" }).lean()) as any;
  if (!doc) {
    const created = await Settings.create({ key: "singleton", ...defaults });
    doc = created.toObject();
  }
  return NextResponse.json({
    ok: true,
    source: "db",
    settings: {
      general: { ...defaults.general, ...doc.general },
      branches: doc.branches?.length ? doc.branches : defaults.branches,
      notifications: Object.keys(doc.notifications ?? {}).length ? doc.notifications : defaults.notifications,
    },
  });
}

export async function PATCH(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to save settings." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  await connectDB();
  const { Settings } = await import("@/models/Settings");
  const { writeAudit } = await import("@/models/AuditLog");

  const update: Record<string, unknown> = {};
  if (body.general) update.general = body.general;
  if (body.branches) update.branches = body.branches;
  if (body.notifications) update.notifications = body.notifications;

  const doc = await Settings.findOneAndUpdate(
    { key: "singleton" },
    { $set: update },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  await writeAudit({ actor: user.name, role: user.role, action: "update", target: "Settings" });

  return NextResponse.json({ ok: true, settings: doc });
}
