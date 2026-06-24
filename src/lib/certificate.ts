import QRCode from "qrcode";
import { siteConfig } from "@/config/site";
import { findCertificate, type Certificate } from "@/data/certificates";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

/** Look up a certificate by number — from the DB when configured, else the seed store. */
export async function getCertificate(number: string): Promise<Certificate | null> {
  const normalized = number.trim();
  if (!normalized) return null;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const { Certificate: CertModel } = await import("@/models/Certificate");
      const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const doc: any = await CertModel.findOne({ number: new RegExp(`^${escaped}$`, "i") }).lean();
      if (!doc) return null;
      return {
        number: doc.number,
        studentName: doc.studentName,
        course: doc.course,
        completionDate: new Date(doc.completionDate).toISOString().slice(0, 10),
        grade: doc.grade ?? "—",
        status: doc.status ?? "valid",
      };
    } catch {
      return null;
    }
  }

  return findCertificate(normalized);
}

export function verificationUrl(number: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL?.trim() || siteConfig.url;
  return `${base.replace(/\/$/, "")}/verify-certificate?number=${encodeURIComponent(number)}`;
}

/** Returns inline SVG markup for a QR code encoding the given text. */
export async function qrSvg(text: string): Promise<string> {
  return QRCode.toString(text, {
    type: "svg",
    margin: 0,
    width: 150,
    color: { dark: "#0b0b14", light: "#ffffff" },
  });
}
