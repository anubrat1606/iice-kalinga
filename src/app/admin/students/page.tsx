import type { Metadata } from "next";
import { Download } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-title";
import { StudentsManager } from "@/components/admin/students-manager";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Students",
  description: "Manage student records.",
};

export default function AdminStudentsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Student Management" description="Add, edit, suspend and review every enrolled student.">
        <Button variant="secondary" size="default" className="h-10">
          <Download className="size-4" /> Export CSV
        </Button>
      </AdminPageHeader>
      <StudentsManager />
    </div>
  );
}
