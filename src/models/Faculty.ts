import { Schema, model, models, type InferSchemaType } from "mongoose";

const FacultySchema = new Schema(
  {
    facultyId: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    department: { type: String },
    designation: { type: String },
    courses: { type: [String], default: [] },
    status: { type: String, enum: ["active", "suspended"], default: "active", index: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export type FacultyDoc = InferSchemaType<typeof FacultySchema> & { _id: string };

export const Faculty = models.Faculty || model("Faculty", FacultySchema);
