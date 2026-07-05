import type { jsPDF } from "jspdf";

const RED: [number, number, number] = [200, 22, 28];
const GOLD: [number, number, number] = [239, 192, 58];
const NAVY: [number, number, number] = [27, 53, 126];
const MUTE: [number, number, number] = [120, 120, 130];

/**
 * Draws the IICE Kalinga brand lockup + receipt meta into the PDF header.
 * Shared by the client ({@link import("./receipt")}) and server
 * ({@link import("./receipt-pdf")}) generators so the receipt stays identical.
 * Content below should start at y ≈ 44mm.
 */
export function drawBrandHeader(doc: jsPDF, W: number, receiptNo: string, date: string) {
  // ── IICE badge ──
  doc.setFillColor(...RED);
  doc.roundedRect(14, 11, 17, 9.5, 1.6, 1.6, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("IICE", 22.5, 17.7, { align: "center" });
  doc.setFillColor(...GOLD);
  doc.roundedRect(15, 21.1, 15, 2.7, 0.6, 0.6, "F");
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(3.1);
  doc.text("COMPUTER & MANAGEMENT", 22.5, 23.0, { align: "center" });

  // ── KALINGA wordmark ──
  doc.setFont("times", "bold");
  doc.setTextColor(...NAVY);
  doc.setFontSize(20);
  doc.text("KALINGA", 35, 20);
  const wmW = doc.getTextWidth("KALINGA");
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.4);
  doc.line(35, 22.3, 35 + wmW, 22.3);
  doc.line(35, 23.1, 35 + wmW, 23.1);

  // ── Receipt meta (right) ──
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...NAVY);
  doc.setFontSize(13);
  doc.text("PAYMENT RECEIPT", W - 14, 15, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...MUTE);
  doc.setFontSize(9);
  doc.text(`Receipt No: ${receiptNo}`, W - 14, 21, { align: "right" });
  doc.text(`Date: ${date || "—"}`, W - 14, 26, { align: "right" });

  // ── Address + divider ──
  doc.setFontSize(7.5);
  doc.setTextColor(...MUTE);
  doc.text("Shastri Chowk, Near Bus Stand, Bhilai, Chhattisgarh 490006", 14, 30);
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.6);
  doc.line(14, 33.5, W - 14, 33.5);
}
