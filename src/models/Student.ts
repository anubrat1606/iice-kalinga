import { Schema, model, models, type InferSchemaType } from "mongoose";

const StudentSchema = new Schema(
  {
    studentId: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    city: { type: String, trim: true },
    course: { type: String },
    batch: { type: String },
    status: { type: String, enum: ["active", "suspended"], default: "active", index: true },
    attendance: { type: Number, default: 100, min: 0, max: 100 },
    feesTotal: { type: Number, default: 0 },
    feesPaid: { type: Number, default: 0 },
    courses: { type: [String], default: [] },
    installments: {
      type: [
        {
          id: { type: String, required: true },
          label: { type: String },
          amount: { type: Number, required: true },
          dueDate: { type: String }, // YYYY-MM-DD
          status: { type: String, enum: ["pending", "paid"], default: "pending" },
          paidDate: { type: String },
          paymentId: { type: String },
        },
      ],
      default: [],
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export type StudentDoc = InferSchemaType<typeof StudentSchema> & { _id: string };

export const Student = models.Student || model("Student", StudentSchema);
