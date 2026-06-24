import { Schema, model, models, type InferSchemaType } from "mongoose";

const ResultSchema = new Schema(
  {
    exam: { type: Schema.Types.ObjectId, ref: "Exam", required: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    studentName: { type: String },
    roll: { type: String },
    marks: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 100 },
    grade: { type: String },
    status: { type: String, enum: ["pass", "fail", "pending"], default: "pending" },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

ResultSchema.index({ exam: 1, student: 1 }, { unique: true });

export type ResultDoc = InferSchemaType<typeof ResultSchema> & { _id: string };

export const Result = models.Result || model("Result", ResultSchema);
