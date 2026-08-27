import { Schema, model, models, type InferSchemaType } from "mongoose";

const BranchSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, default: "" },
    students: { type: Number, default: 0 },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false },
);

const SettingsSchema = new Schema(
  {
    // Singleton — always fetched/updated as the single "current" doc.
    key: { type: String, default: "singleton", unique: true },
    general: {
      name: { type: String },
      tagline: { type: String },
      email: { type: String },
      phone: { type: String },
      address: { type: String },
      academicYear: { type: String },
    },
    branches: { type: [BranchSchema], default: [] },
    notifications: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export type SettingsDoc = InferSchemaType<typeof SettingsSchema> & { _id: string };

export const Settings = models.Settings || model("Settings", SettingsSchema);
