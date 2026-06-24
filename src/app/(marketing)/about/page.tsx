import type { Metadata } from "next";
import { Compass, Heart, Rocket, Target } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeading } from "@/components/site/section-heading";
import { WhyChooseUs } from "@/components/site/sections/why-choose-us";
import { CtaSection } from "@/components/site/sections/cta";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import { heroStats } from "@/data/marketing";

export const metadata: Metadata = {
  title: "About",
  description:
    "IICE Kalinga is on a mission to make world-class, industry-ready education accessible — built on mentorship, practical learning, and real outcomes.",
};

const values = [
  {
    icon: Target,
    title: "Outcome-obsessed",
    desc: "Every program is reverse-engineered from the careers our learners want — not the other way around.",
  },
  {
    icon: Heart,
    title: "Learner-first",
    desc: "Small cohorts, real mentorship, and support that doesn't stop at graduation.",
  },
  {
    icon: Rocket,
    title: "Always current",
    desc: "Curriculum updated continuously with industry partners so skills never go stale.",
  },
  {
    icon: Compass,
    title: "Integrity",
    desc: "Transparent fees, verifiable certificates, and honest guidance at every step.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our Story"
        title={
          <>
            Education that opens{" "}
            <span className="text-gradient">real doors</span>
          </>
        }
        description="Founded in the heart of Kalinga, we set out to bridge the gap between ambition and opportunity — with mentorship, practical learning, and credentials that employers trust."
      />

      {/* Mission & Vision */}
      <section className="container py-12 lg:py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-soft lg:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/10 blur-3xl" />
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Target className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold tracking-tight">Our Mission</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              To make industry-grade education accessible to every ambitious learner — combining
              expert mentorship, hands-on projects, and dedicated placement support into one
              seamless experience that turns potential into a thriving career.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-soft lg:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-fuchsia-500/10 blur-3xl" />
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-fuchsia-500/10 text-fuchsia-500">
              <Compass className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold tracking-tight">Our Vision</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              To become the most trusted launchpad for careers in technology, design, and
              business across Eastern India — where every graduate carries skills, confidence,
              and a credential that genuinely stands for excellence.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Impact */}
      <section id="impact" className="container scroll-mt-24 py-12 lg:py-16">
        <SectionHeading
          eyebrow="Our Impact"
          title={
            <>
              Numbers that mean{" "}
              <span className="text-gradient">careers</span>
            </>
          }
          description="Behind every statistic is a learner who took a chance on themselves — and a team that backed them all the way."
        />
        <StaggerGroup className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {heroStats.map((stat) => (
            <StaggerItem key={stat.label}>
              <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
                <div className="font-display text-4xl font-bold tracking-tight tabular-nums">
                  <CountUp to={stat.value} />
                  <span className="text-gradient">{stat.suffix}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* Values */}
      <section className="container py-12 lg:py-16">
        <SectionHeading
          eyebrow="What we stand for"
          title="The principles behind everything we build"
        />
        <StaggerGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <StaggerItem key={v.title} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-soft">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <v.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      <WhyChooseUs />
      <CtaSection />
    </>
  );
}
