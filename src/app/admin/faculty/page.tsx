import type { Metadata } from "next";
import { Download } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-title";
import { FacultyManager } from "@/components/admin/faculty-manager";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Faculty",
  description: "Manage faculty members.",
};

export default function AdminFacultyPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Faculty Management" description="Add, review, and manage your teaching staff.">
        <Button variant="secondary" size="default" className="h-10">
          <Download className="size-4" /> Export CSV
        </Button>
      </AdminPageHeader>
      <FacultyManager />
    </div>
  );
}
