import { Schema, model, models, type InferSchemaType } from "mongoose";

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "interested",
  "follow_up",
  "payment_pending",
  "enrolled",
  "rejected",
] as const;

export const LEAD_EVENT_TYPES = ["created", "status", "note", "call", "assignment", "whatsapp"] as const;

const LeadEventSchema = new Schema(
  {
    type: { type: String, enum: LEAD_EVENT_TYPES, required: true },
    text: { type: String, required: true },
    by: { type: String, default: "System" },
    at: { type: Date, default: Date.now },
  },
  { _id: true },
);

const LeadSchema = new Schema(
  {
    leadId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    city: { type: String, trim: true },
    course: { type: String, required: true },
    status: { type: String, enum: LEAD_STATUSES, default: "new", index: true },
    source: { type: String, default: "Website" },
    assignedTo: { type: String, default: null, index: true },
    score: { type: Number, default: 0, min: 0, max: 100 },
    value: { type: Number, default: 0 },
    events: { type: [LeadEventSchema], default: [] },
  },
  { timestamps: true },
);

LeadSchema.index({ createdAt: -1 });
LeadSchema.index({ name: "text", email: "text", course: "text" });

export type LeadDoc = InferSchemaType<typeof LeadSchema> & { _id: string };

export const Lead = models.Lead || model("Lead", LeadSchema);
