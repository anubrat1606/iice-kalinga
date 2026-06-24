import { Schema, model, models, type InferSchemaType } from "mongoose";

const CertificateSchema = new Schema(
  {
    number: { type: String, required: true, unique: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: "Student" },
    studentName: { type: String, required: true },
    course: { type: String, required: true },
    completionDate: { type: Date, required: true },
    grade: { type: String },
    status: { type: String, enum: ["valid", "revoked"], default: "valid", index: true },
    qrUrl: { type: String },
    verificationUrl: { type: String },
  },
  { timestamps: true },
);

export type CertificateDoc = InferSchemaType<typeof CertificateSchema> & { _id: string };

export const Certificate = models.Certificate || model("Certificate", CertificateSchema);
