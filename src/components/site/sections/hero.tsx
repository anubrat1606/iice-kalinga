"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, GraduationCap, PlayCircle, Sparkles, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUp } from "@/components/motion/count-up";
import { heroStats } from "@/data/marketing";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] },
  }),
};

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-28">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid mask-radial-faded opacity-60" />
        <div className="absolute left-1/2 top-[-10%] h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-gradient-radial from-primary/25 via-primary/5 to-transparent blur-2xl" />
        {!reduce && (
          <>
            <motion.div
              aria-hidden
              animate={{ x: [0, 40, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl"
            />
            <motion.div
              aria-hidden
              animate={{ x: [0, -30, 0], y: [0, 40, 0], scale: [1, 1.15, 1] }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-[-6rem] top-48 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl"
            />
          </>
        )}
      </div>

      <div className="container grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left: copy */}
        <div className="text-center lg:text-left">
          <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show">
            <Link
              href="/inquiry"
              className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/60 py-1.5 pl-1.5 pr-4 text-sm shadow-soft backdrop-blur transition-colors hover:border-primary/40"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-brand px-2.5 py-0.5 text-xs font-semibold text-white">
                <Sparkles className="size-3" /> New
              </span>
              <span className="text-muted-foreground">Admissions open · 2026 Intake</span>
              <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          <motion.h1
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-6 font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.1rem]"
          >
            Build a career
            <br className="hidden sm:block" /> you're{" "}
            <span className="relative whitespace-nowrap text-gradient">
              proud of
              <svg
                className="absolute -bottom-2 left-0 h-3 w-full text-primary/50"
                viewBox="0 0 100 12"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path d="M1 9 Q 50 1 99 7" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0"
          >
            IICE Kalinga blends expert mentorship, project-first learning, and verified
            certifications into one premium platform — engineered to make you industry-ready.
          </motion.p>

          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-9 flex flex-col items-center gap-3 sm:flex-row lg:justify-start"
          >
            <Button asChild variant="gradient" size="xl" className="w-full sm:w-auto">
              <Link href="/inquiry">
                Apply Now <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="glass" size="xl" className="w-full sm:w-auto">
              <Link href="/courses">
                <PlayCircle className="size-4" /> Explore Courses
              </Link>
            </Button>
          </motion.div>

          <motion.div
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-9 flex flex-col items-center gap-4 sm:flex-row lg:justify-start"
          >
            <div className="flex -space-x-2.5">
              {["A", "R", "P", "S", "M"].map((c, i) => (
                <span
                  key={c}
                  className="inline-flex size-9 items-center justify-center rounded-full border-2 border-background bg-gradient-brand text-xs font-semibold text-white"
                  style={{ zIndex: 5 - i }}
                >
                  {c}
                </span>
              ))}
            </div>
            <div className="text-sm">
              <div className="flex items-center justify-center gap-1 lg:justify-start">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-warning text-warning" />
                ))}
                <span className="ml-1 font-semibold">4.9/5</span>
              </div>
              <p className="text-muted-foreground">loved by students across Bhilai &amp; Durg</p>
            </div>
          </motion.div>
        </div>

        {/* Right: floating product preview */}
        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
          style={{ perspective: 1200 }}
        >
          <HeroPreview reduce={!!reduce} />
        </motion.div>
      </div>

      {/* Stat band */}
      <div className="container mt-16 lg:mt-24">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border/60 lg:grid-cols-4">
          {heroStats.map((stat) => (
            <div key={stat.label} className="bg-card/70 px-6 py-7 text-center backdrop-blur">
              <div className="font-display text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                <CountUp to={stat.value} />
                <span className="text-gradient">{stat.suffix}</span>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HeroPreview({ reduce }: { reduce: boolean }) {
  const bars = [42, 64, 50, 78, 60, 92, 84];
  return (
    <div className="relative">
      {/* Glow */}
      <div className="absolute inset-6 -z-10 rounded-[2rem] bg-gradient-brand opacity-40 blur-3xl" />

      {/* Main dashboard card */}
      <div className="card-surface overflow-hidden rounded-[1.75rem] border-gradient p-1.5 shadow-soft-lg">
        <div className="rounded-[1.4rem] bg-background/60 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-7 items-center justify-center rounded-lg bg-gradient-brand text-white">
                <GraduationCap className="size-4" />
              </span>
              <span className="text-sm font-semibold">Student Dashboard</span>
            </div>
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-destructive/60" />
              <span className="size-2.5 rounded-full bg-warning/60" />
              <span className="size-2.5 rounded-full bg-success/60" />
            </div>
          </div>

          <div className="space-y-4 p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-card/60 p-3.5">
                <p className="text-xs text-muted-foreground">Course progress</p>
                <p className="mt-1 font-display text-2xl font-bold">82%</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className="h-full rounded-full bg-gradient-brand"
                    initial={{ width: 0 }}
                    animate={{ width: "82%" }}
                    transition={{ duration: 1.2, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card/60 p-3.5">
                <p className="text-xs text-muted-foreground">Attendance</p>
                <p className="mt-1 font-display text-2xl font-bold text-success">96%</p>
                <p className="mt-2 inline-flex items-center gap-1 text-xs text-success">
                  <TrendingUp className="size-3" /> +4% this week
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">Weekly study hours</p>
                <span className="rounded-md bg-success/12 px-1.5 py-0.5 text-[0.65rem] font-semibold text-success">
                  +18%
                </span>
              </div>
              <div className="flex h-24 items-end gap-2">
                {bars.map((h, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 rounded-md bg-gradient-to-t from-primary to-fuchsia-400"
                    initial={reduce ? { height: `${h}%` } : { height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.7, delay: 0.7 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating mini cards */}
      {!reduce && (
        <>
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-5 top-24 hidden rounded-2xl border border-border bg-card/90 p-3 shadow-soft-lg backdrop-blur-xl sm:block"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-success/12 text-success">
                <Star className="size-4 fill-current" />
              </span>
              <div>
                <p className="text-xs font-semibold">Certificate ready</p>
                <p className="text-[0.7rem] text-muted-foreground">QR-verified · 2026</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -right-4 bottom-16 hidden rounded-2xl border border-border bg-card/90 p-3 shadow-soft-lg backdrop-blur-xl sm:block"
          >
            <p className="text-[0.7rem] text-muted-foreground">Next exam</p>
            <p className="text-sm font-semibold">Full-Stack · Module 6</p>
            <p className="mt-0.5 text-[0.7rem] font-medium text-primary">in 3 days</p>
          </motion.div>
        </>
      )}
    </div>
  );
}
