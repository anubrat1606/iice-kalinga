import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { FacultyManager } from "@/components/admin/faculty-manager";

export const metadata: Metadata = {
  title: "Faculty",
  description: "Manage faculty members.",
};

export default function AdminFacultyPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Faculty Management" description="Add, review, and manage your teaching staff." />
      <FacultyManager />
    </div>
  );
}
