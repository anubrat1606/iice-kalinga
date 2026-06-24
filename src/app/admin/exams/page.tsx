import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { ExamsManager } from "@/components/admin/exams-manager";

export const metadata: Metadata = {
  title: "Examinations",
  description: "Create and manage examinations.",
};

export default function AdminExamsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Examination Management" description="Schedule exams, track registrations, and publish results." />
      <ExamsManager />
    </div>
  );
}
