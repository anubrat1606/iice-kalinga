import { Schema, model, models, type InferSchemaType } from "mongoose";

export const EXAM_STATUSES = ["scheduled", "ongoing", "completed", "published"] as const;

const ExamSchema = new Schema(
  {
    examId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    course: { type: String, required: true },
    date: { type: String },
    time: { type: String },
    mode: { type: String, enum: ["Online", "On-campus"], default: "Online" },
    durationMins: { type: Number, default: 90 },
    totalMarks: { type: Number, default: 100 },
    fee: { type: Number, default: 0 },
    registrations: { type: Number, default: 0 },
    status: { type: String, enum: EXAM_STATUSES, default: "scheduled", index: true },
  },
  { timestamps: true },
);

export type ExamDoc = InferSchemaType<typeof ExamSchema> & { _id: string };

export const Exam = models.Exam || model("Exam", ExamSchema);
