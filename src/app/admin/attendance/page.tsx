import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { AttendanceManager } from "@/components/admin/attendance-manager";

export const metadata: Metadata = { title: "Attendance" };

export default function AdminAttendancePage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Attendance" description="Mark, override and monitor attendance across every batch." />
      <AttendanceManager />
    </div>
  );
}
