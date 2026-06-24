import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { FacultyAssignments } from "@/components/faculty/faculty-assignments";

export const metadata: Metadata = { title: "Assignments" };

export default function FacultyAssignmentsPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Assignments" description="Create tasks, track submissions and grade your batches." />
      <FacultyAssignments />
    </div>
  );
}
