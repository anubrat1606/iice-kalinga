import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { CertificateVerifier } from "@/components/site/certificate-verifier";

export const metadata: Metadata = {
  title: "Verify Certificate",
  description:
    "Instantly verify the authenticity of any IICE Kalinga certificate using its certificate number or QR code.",
};

export default function VerifyCertificatePage() {
  return (
    <>
      <PageHeader
        eyebrow="Trust & Verification"
        title={
          <>
            Verify a <span className="text-gradient">certificate</span>
          </>
        }
        description="Every IICE Kalinga certificate is tamper-proof and publicly verifiable. Confirm authenticity in seconds."
      />
      <section className="container pb-24">
        <CertificateVerifier />
      </section>
    </>
  );
}
