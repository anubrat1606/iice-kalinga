import { Schema, model, models, type InferSchemaType } from "mongoose";

const AttendanceSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    course: { type: String },
    batch: { type: String, index: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ["present", "absent", "late"], default: "present" },
    markedBy: { type: String },
  },
  { timestamps: true },
);

// One record per student per course per day (lets a student be marked across
// multiple programs/batches on the same date — the old {student,date} unique
// index wrongly blocked that).
AttendanceSchema.index({ student: 1, course: 1, date: 1 }, { unique: true });

export type AttendanceDoc = InferSchemaType<typeof AttendanceSchema> & { _id: string };

export const Attendance = models.Attendance || model("Attendance", AttendanceSchema);
