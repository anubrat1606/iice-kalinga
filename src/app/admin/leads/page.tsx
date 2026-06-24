import type { Metadata } from "next";
import { Download, UserPlus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-title";
import { LeadsCrm } from "@/components/admin/leads-crm";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Lead CRM",
  description: "Manage the admissions pipeline.",
};

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Lead CRM"
        description="Track, assign, and convert every admissions enquiry."
      >
        <Button variant="outline" size="default" className="h-10">
          <Download className="size-4" /> Export
        </Button>
        <Button variant="gradient" size="default" className="h-10">
          <UserPlus className="size-4" /> Add lead
        </Button>
      </AdminPageHeader>

      <LeadsCrm />
    </div>
  );
}
