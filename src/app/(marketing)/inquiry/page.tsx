import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendarClock, MessageCircle, PhoneCall, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { InquiryForm } from "@/components/site/inquiry-form";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Apply Now",
  description:
    "Start your journey with IICE Kalinga. Submit an inquiry and a counsellor will reach out with everything you need.",
};

const perks = [
  {
    icon: PhoneCall,
    title: "Instant counsellor callback",
    desc: "A program advisor connects with you within working hours.",
  },
  {
    icon: CalendarClock,
    title: "Free demo session",
    desc: "Sit in on a live class before you commit.",
  },
  {
    icon: ShieldCheck,
    title: "Scholarship guidance",
    desc: "We'll help you find every discount you qualify for.",
  },
];

export default function InquiryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Admissions"
        title={
          <>
            Take the first step <span className="text-gradient">today</span>
          </>
        }
        description="Tell us a little about yourself. It takes under a minute, and a counsellor will personally guide you from here."
      />

      <section className="container pb-24">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Suspense fallback={<div className="card-surface h-[36rem] rounded-3xl" />}>
            <InquiryForm />
          </Suspense>

          <Reveal delay={0.1} className="space-y-5">
            <div className="card-surface rounded-3xl p-6">
              <h3 className="font-display text-lg font-semibold">What happens next</h3>
              <ul className="mt-5 space-y-5">
                {perks.map((p) => (
                  <li key={p.title} className="flex gap-4">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <p.icon className="size-5" />
                    </span>
                    <div>
                      <p className="font-medium">{p.title}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{p.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={`https://wa.me/${siteConfig.contact.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-3xl border border-success/30 bg-success/10 p-6 transition-colors hover:bg-success/15"
            >
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-success text-white">
                <MessageCircle className="size-6" />
              </span>
              <div>
                <p className="font-semibold">Prefer to chat?</p>
                <p className="text-sm text-muted-foreground">
                  Message us on WhatsApp for an instant reply.
                </p>
              </div>
            </a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
