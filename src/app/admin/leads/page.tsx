import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { LeadsCrm } from "@/components/admin/leads-crm";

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
      />

      <LeadsCrm />
    </div>
  );
}
