import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { StudentExams } from "@/components/student/student-exams";
import { getSessionStudent } from "@/lib/student/session";

export const metadata: Metadata = { title: "Examinations & Study Material" };

export default async function StudentExamsPage() {
  const student = await getSessionStudent();
  return (
    <div className="space-y-6">
      <PageHeading
        title="Examinations"
        description="Register for exams, download hall tickets, and access your study material."
      />
      <StudentExams course={student?.course} />
    </div>
  );
}
