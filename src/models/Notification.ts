import { Schema, model, models, type InferSchemaType } from "mongoose";

export const NOTIFICATION_CHANNELS = ["whatsapp", "sms", "email", "in_app"] as const;

const NotificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },
    title: { type: String, required: true },
    body: { type: String },
    channel: { type: String, enum: NOTIFICATION_CHANNELS, default: "in_app" },
    event: { type: String },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

NotificationSchema.index({ createdAt: -1 });

export type NotificationDoc = InferSchemaType<typeof NotificationSchema> & { _id: string };

export const Notification = models.Notification || model("Notification", NotificationSchema);
