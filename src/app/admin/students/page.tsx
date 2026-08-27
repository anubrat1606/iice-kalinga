import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { StudentsManager } from "@/components/admin/students-manager";

export const metadata: Metadata = {
  title: "Students",
  description: "Manage student records.",
};

export default function AdminStudentsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Student Management" description="Add, edit, suspend and review every enrolled student." />
      <StudentsManager />
    </div>
  );
}
