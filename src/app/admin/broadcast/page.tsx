import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { BroadcastManager } from "@/components/admin/broadcast-manager";

export const metadata: Metadata = {
  title: "Announcements",
  description: "Send a message to students by course and batch.",
};

export default function AdminBroadcastPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Announcements"
        description="Send a message to your students — everyone, or filtered by course and batch — over SMS and email."
      />
      <BroadcastManager />
    </div>
  );
}
