import { formatINR } from "@/lib/utils";

export interface ReceiptData {
  receiptNo: string;
  studentName: string;
  roll?: string;
  course: string;
  particulars: string;
  amount: number;
  date: string;
  method: string;
  status?: string;
}

const BRAND: [number, number, number] = [109, 92, 240];
const INK: [number, number, number] = [15, 23, 42];
const MUTE: [number, number, number] = [130, 130, 140];

/**
 * Generate and download a branded A4 PDF receipt for a single payment.
 * Lazy-loads jsPDF so it never hits the initial bundle.
 */
export async function downloadReceiptPDF(r: ReceiptData) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();

  // Header band
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, W, 32, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("IICE Kalinga", 14, 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Institute of Excellence · Bhubaneswar, Odisha", 14, 23);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("PAYMENT RECEIPT", W - 14, 15, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Receipt No: ${r.receiptNo}`, W - 14, 22, { align: "right" });
  doc.text(`Date: ${r.date || "—"}`, W - 14, 27, { align: "right" });

  // Details table
  const rows: [string, string][] = [
    ["Student", r.studentName],
    ...(r.roll ? ([["Roll / Student ID", r.roll]] as [string, string][]) : []),
    ["Course", r.course],
    ["Particulars", r.particulars],
    ["Payment Method", r.method || "—"],
    ["Status", (r.status || "PAID").toUpperCase()],
  ];
  autoTable(doc, {
    startY: 44,
    body: rows,
    theme: "plain",
    styles: { fontSize: 10, cellPadding: 3, textColor: INK },
    columnStyles: {
      0: { textColor: MUTE, cellWidth: 55 },
      1: { fontStyle: "bold" },
    },
    margin: { left: 14, right: 14 },
  });

  // Amount highlight box
  const afterTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 90;
  const boxY = afterTable + 8;
  doc.setFillColor(246, 245, 252);
  doc.setDrawColor(...BRAND);
  doc.roundedRect(14, boxY, W - 28, 22, 3, 3, "FD");
  doc.setTextColor(...MUTE);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Amount Paid", 22, boxY + 9);
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(formatINR(r.amount), W - 22, boxY + 14, { align: "right" });

  // Footer
  const footY = boxY + 38;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTE);
  doc.text("Thank you for your payment.", 14, footY);
  doc.text(
    "This is a computer-generated receipt and does not require a signature.",
    14,
    footY + 5,
  );
  doc.text("For queries, contact accounts@iicekalinga.edu.in", 14, footY + 10);

  const file = `${r.receiptNo || "receipt"}.pdf`.replace(/[^\w.-]+/g, "-");
  doc.save(file);
}
