import Link from "next/link";
import { ArrowRight, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";

export function CtaSection() {
  return (
    <section className="container py-12 lg:py-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-brand-600 via-primary to-fuchsia-600 px-6 py-16 text-center shadow-glow-lg sm:px-12 lg:py-20">
          {/* Decorative layers */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,white,transparent_55%)] opacity-15" />
          <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-30" />
          <div className="pointer-events-none absolute -bottom-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-white/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] backdrop-blur">
              Limited seats · 2026 Intake
            </span>
            <h2 className="mt-6 font-display text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.08]">
              Your future starts with a single step.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              Join thousands of learners who turned ambition into achievement. Talk to a
              counsellor today and find the program built for your goals.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="xl" className="w-full bg-white text-brand-700 hover:bg-white/90 sm:w-auto">
                <Link href="/inquiry">
                  Apply Now <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="xl"
                variant="outline"
                className="w-full border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white sm:w-auto"
              >
                <a href={`tel:${siteConfig.contact.phone}`}>
                  <PhoneCall className="size-4" /> Talk to a counsellor
                </a>
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
