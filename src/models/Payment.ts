import { Schema, model, models, type InferSchemaType } from "mongoose";

export const PAYMENT_TYPES = ["payment", "refund", "scholarship", "discount"] as const;
export const PAYMENT_STATUSES = ["success", "pending", "refunded", "failed"] as const;

const PaymentSchema = new Schema(
  {
    paymentId: { type: String, required: true, unique: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: "Student", index: true },
    studentName: { type: String },
    course: { type: String },
    amount: { type: Number, required: true },
    type: { type: String, enum: PAYMENT_TYPES, default: "payment", index: true },
    method: { type: String, default: "Razorpay" },
    status: { type: String, enum: PAYMENT_STATUSES, default: "pending", index: true },
    date: { type: String }, // YYYY-MM-DD for manually-recorded (offline) transactions
    note: { type: String },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    receiptUrl: { type: String },
    invoiceUrl: { type: String },
  },
  { timestamps: true },
);

PaymentSchema.index({ createdAt: -1 });

export type PaymentDoc = InferSchemaType<typeof PaymentSchema> & { _id: string };

export const Payment = models.Payment || model("Payment", PaymentSchema);
