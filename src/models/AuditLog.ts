import { Schema, model, models, type InferSchemaType } from "mongoose";

export const AUDIT_ACTIONS = [
  "create",
  "update",
  "delete",
  "suspend",
  "publish",
  "payment",
  "login",
  "export",
  "notify",
] as const;

const AuditLogSchema = new Schema(
  {
    actor: { type: String, required: true },
    actorId: { type: Schema.Types.ObjectId, ref: "User" },
    role: { type: String },
    action: { type: String, enum: AUDIT_ACTIONS, required: true, index: true },
    target: { type: String, required: true },
    field: { type: String },
    before: { type: String },
    after: { type: String },
    ip: { type: String },
  },
  { timestamps: { createdAt: "at", updatedAt: false } },
);

AuditLogSchema.index({ at: -1 });

export type AuditLogDoc = InferSchemaType<typeof AuditLogSchema> & { _id: string };

export const AuditLog = models.AuditLog || model("AuditLog", AuditLogSchema);

/** Fire-and-forget audit writer; never throws into the calling request. */
export async function writeAudit(entry: {
  actor: string;
  role?: string;
  action: (typeof AUDIT_ACTIONS)[number];
  target: string;
  field?: string;
  before?: string;
  after?: string;
  ip?: string;
}) {
  try {
    await AuditLog.create(entry);
  } catch {
    // swallow — auditing must not break the primary action
  }
}
