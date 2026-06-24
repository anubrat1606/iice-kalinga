import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { StudentExams } from "@/components/student/student-exams";

export const metadata: Metadata = { title: "Examinations" };

export default function StudentExamsPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Examinations" description="Register for exams and download your hall tickets." />
      <StudentExams />
    </div>
  );
}
