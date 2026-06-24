import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { FacultyNotes } from "@/components/faculty/faculty-notes";

export const metadata: Metadata = { title: "Notes & Resources" };

export default function FacultyNotesPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Notes & Resources" description="Upload and manage learning material for your classes." />
      <FacultyNotes />
    </div>
  );
}
