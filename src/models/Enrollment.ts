import { Schema, model, models, type InferSchemaType } from "mongoose";

const EnrollmentSchema = new Schema(
  {
    enrollmentId: { type: String, required: true, unique: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    status: { type: String, enum: ["active", "completed", "cancelled"], default: "active" },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    amountPaid: { type: Number, default: 0 },
    invoiceId: { type: String },
    enrolledAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

export type EnrollmentDoc = InferSchemaType<typeof EnrollmentSchema> & { _id: string };

export const Enrollment = models.Enrollment || model("Enrollment", EnrollmentSchema);
