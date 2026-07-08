import { Schema, model, models, type InferSchemaType } from "mongoose";

export const ROLES = ["super_admin", "admin", "counselor", "faculty", "finance", "student"] as const;

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "student", index: true },
    phone: { type: String, trim: true },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    emailVerified: { type: Boolean, default: false },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    avatarUrl: { type: String },
    lastLoginAt: { type: Date },
    // Single active session: the id of the currently-valid login. A new login
    // rotates this, which invalidates any session still holding the old id (so
    // the same account can't be used on two devices at once).
    sessionId: { type: String, select: false },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: string };

export const User = models.User || model("User", UserSchema);
