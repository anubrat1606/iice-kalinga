import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { FacultyStudents } from "@/components/faculty/faculty-students";

export const metadata: Metadata = { title: "Students" };

export default function FacultyStudentsPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Students" description="Your students across all batches, with attendance and performance." />
      <FacultyStudents />
    </div>
  );
}
