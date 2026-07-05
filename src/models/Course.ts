import { Schema, model, models, type InferSchemaType } from "mongoose";

export const COURSE_STATUSES = ["published", "draft", "archived"] as const;
export const LESSON_TYPES = ["video", "reading", "resource", "quiz"] as const;

const LessonSchema = new Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: LESSON_TYPES, default: "video" },
    duration: { type: String },
    url: { type: String },
  },
  { _id: true },
);

const ModuleSchema = new Schema(
  {
    title: { type: String, required: true },
    order: { type: Number, default: 0 },
    lessons: { type: [LessonSchema], default: [] },
  },
  { _id: true },
);

const CourseSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    stream: { type: String, enum: ["CVRU", "IICE"], default: "IICE", index: true },
    category: { type: String, index: true },
    description: { type: String },
    thumbnail: { type: String },
    durationMonths: { type: Number, default: 1 },
    fees: { type: Number, default: 0 },
    level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
    outcomes: { type: [String], default: [] },
    status: { type: String, enum: COURSE_STATUSES, default: "draft", index: true },
    enrollments: { type: Number, default: 0 },
    modules: { type: [ModuleSchema], default: [] },
  },
  { timestamps: true },
);

export type CourseDoc = InferSchemaType<typeof CourseSchema> & { _id: string };

export const Course = models.Course || model("Course", CourseSchema);
