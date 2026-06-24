import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { CertificatesManager } from "@/components/admin/certificates-manager";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Issue and manage certificates.",
};

export default function AdminCertificatesPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Certificate Management" description="Issue QR-verifiable certificates and manage their status." />
      <CertificatesManager />
    </div>
  );
}
