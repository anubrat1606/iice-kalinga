export interface CsvColumn<T> {
  key: keyof T;
  label: string;
}

function escapeCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCSV<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const header = columns.map((c) => escapeCell(c.label)).join(",");
  const body = rows
    .map((row) => columns.map((c) => escapeCell(row[c.key])).join(","))
    .join("\n");
  return `${header}\n${body}`;
}

export function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const cellValue = (v: unknown) => (v == null ? "" : v);

/** Real .xlsx via SheetJS (write-only). Lazy-loaded so it never hits the initial bundle. */
export async function downloadXLSX<T>(filename: string, sheet: string, rows: T[], columns: CsvColumn<T>[]) {
  const XLSX = await import("xlsx");
  const header = columns.map((c) => c.label);
  const body = rows.map((row) => columns.map((c) => cellValue(row[c.key])));
  const ws = XLSX.utils.aoa_to_sheet([header, ...body]);
  ws["!cols"] = columns.map((c) => ({ wch: Math.max(12, c.label.length + 2) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheet.slice(0, 31));
  XLSX.writeFile(wb, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
}

/** Real, paginated PDF table via jsPDF + autotable (brand-styled header). Lazy-loaded. */
export async function downloadPDF<T>(filename: string, title: string, rows: T[], columns: CsvColumn<T>[]) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const doc = new jsPDF({ orientation: columns.length > 6 ? "landscape" : "portrait" });

  doc.setFontSize(15);
  doc.text(title, 14, 16);
  doc.setFontSize(9);
  doc.setTextColor(130);
  doc.text(`IICE Kalinga · ${rows.length} records`, 14, 22);

  autoTable(doc, {
    startY: 27,
    head: [columns.map((c) => c.label)],
    body: rows.map((row) => columns.map((c) => String(cellValue(row[c.key])))),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [109, 92, 240], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [246, 245, 252] },
    margin: { left: 14, right: 14 },
  });

  doc.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}
