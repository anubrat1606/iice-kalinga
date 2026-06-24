import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, BadgeCheck, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/ui/logo";
import { PrintButton } from "@/components/site/print-button";
import { getCertificate, qrSvg, verificationUrl } from "@/lib/certificate";

export async function generateMetadata({ params }: { params: Promise<{ number: string }> }): Promise<Metadata> {
  const { number } = await params;
  return { title: `Certificate ${decodeURIComponent(number)}`, robots: { index: false } };
}

export default async function CertificatePage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const cert = await getCertificate(decodeURIComponent(number));
  if (!cert) notFound();

  const qr = await qrSvg(verificationUrl(cert.number));
  const date = new Date(cert.completionDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const revoked = cert.status === "revoked";

  return (
    <main className="min-h-dvh bg-muted/40 px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-4xl">
        {/* Toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link href="/verify-certificate" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to verification
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline">
              <Link href={`/verify-certificate?number=${encodeURIComponent(cert.number)}`}>
                <BadgeCheck className="size-4" /> Verify
              </Link>
            </Button>
            <PrintButton />
          </div>
        </div>

        {/* Certificate */}
        <div className="rounded-[1.6rem] bg-gradient-brand p-[3px] shadow-soft-lg print:shadow-none">
          <div className="relative overflow-hidden rounded-[1.4rem] bg-white px-8 py-10 text-slate-900 sm:px-14 sm:py-14">
            {/* watermark */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="select-none text-[8rem] font-black uppercase tracking-tight text-slate-900/[0.03] sm:text-[12rem]">IICE</span>
            </div>
            {/* corner accents */}
            <span className="pointer-events-none absolute left-5 top-5 size-12 rounded-tl-xl border-l-2 border-t-2 border-brand-300" />
            <span className="pointer-events-none absolute right-5 top-5 size-12 rounded-tr-xl border-r-2 border-t-2 border-brand-300" />
            <span className="pointer-events-none absolute bottom-5 left-5 size-12 rounded-bl-xl border-b-2 border-l-2 border-brand-300" />
            <span className="pointer-events-none absolute bottom-5 right-5 size-12 rounded-br-xl border-b-2 border-r-2 border-brand-300" />

            <div className="relative text-center">
              {/* Header */}
              <div className="flex items-center justify-center gap-2.5">
                <LogoMark />
                <div className="text-left leading-none">
                  <p className="font-display text-lg font-bold tracking-tight">IICE Kalinga</p>
                  <p className="text-[0.6rem] font-medium uppercase tracking-[0.2em] text-slate-500">Institute of Excellence</p>
                </div>
              </div>

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.32em] text-brand-600">Certificate of Completion</p>
              <div className="mx-auto mt-2 h-1 w-16 rounded-full bg-gradient-brand" />

              <p className="mt-8 text-sm text-slate-500">This certificate is proudly presented to</p>
              <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{cert.studentName}</h1>
              <div className="mx-auto mt-3 h-px w-64 max-w-full bg-slate-200" />

              <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                for successfully completing the program{" "}
                <span className="font-semibold text-slate-900">{cert.course}</span>
                {cert.grade && cert.grade !== "—" ? (
                  <>
                    {" "}with a grade of <span className="font-semibold text-slate-900">{cert.grade}</span>
                  </>
                ) : null}
                , awarded on <span className="font-semibold text-slate-900">{date}</span>.
              </p>

              {/* Seal + revoked badge */}
              <div className="mt-8 flex items-center justify-center">
                {revoked ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-bold uppercase tracking-wide text-red-600">
                    <ShieldX className="size-5" /> Revoked
                  </span>
                ) : (
                  <span className="inline-flex size-20 items-center justify-center rounded-full bg-gradient-brand text-white shadow-glow">
                    <BadgeCheck className="size-9" />
                  </span>
                )}
              </div>

              {/* Footer */}
              <div className="mt-10 grid grid-cols-3 items-end gap-4">
                <div className="text-center">
                  <div className="mx-auto h-10" />
                  <div className="mx-auto w-36 border-t border-slate-300 pt-1.5 text-xs font-medium text-slate-600">Director</div>
                </div>

                <div className="flex flex-col items-center">
                  <div className="size-[88px] rounded-lg border border-slate-200 bg-white p-1.5" dangerouslySetInnerHTML={{ __html: qr }} />
                  <p className="mt-1.5 text-[0.6rem] font-medium uppercase tracking-wide text-slate-400">Scan to verify</p>
                  <p className="mt-0.5 font-mono text-[0.7rem] font-semibold text-slate-700">{cert.number}</p>
                </div>

                <div className="text-center">
                  <div className="mx-auto h-10" />
                  <div className="mx-auto w-36 border-t border-slate-300 pt-1.5 text-xs font-medium text-slate-600">Registrar</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-muted-foreground print:hidden">
          Verify authenticity at {verificationUrl(cert.number)}
        </p>
      </div>
    </main>
  );
}
