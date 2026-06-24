import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { AttendanceMarker } from "@/components/faculty/attendance-marker";

export const metadata: Metadata = { title: "Attendance" };

export default function FacultyAttendancePage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Mark attendance" description="Select a batch and record today's attendance." />
      <AttendanceMarker />
    </div>
  );
}
