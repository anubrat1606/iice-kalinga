import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { CoursesManager } from "@/components/admin/courses-manager";

export const metadata: Metadata = {
  title: "Courses",
  description: "Manage the course catalog.",
};

export default function AdminCoursesPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Course Management" description="Create, edit, publish and archive your programs." />
      <CoursesManager />
    </div>
  );
}
