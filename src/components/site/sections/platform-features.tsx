"use client";

import { motion } from "framer-motion";
import { BookOpen, CheckCircle2 } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { features } from "@/data/marketing";
import { cn } from "@/lib/utils";

const spans = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-4"];

export function PlatformFeatures() {
  return (
    <section className="container py-20 lg:py-28">
      <SectionHeading
        eyebrow="The Platform"
        title={
          <>
            One platform.{" "}
            <span className="text-gradient">Every workflow.</span>
          </>
        }
        description="From the first enquiry to the final certificate — admissions, learning, examinations, and finance, beautifully connected."
      />

      <div className="mt-14 grid gap-5 lg:grid-cols-6">
        {features.map((feature, i) => (
          <Reveal
            key={feature.title}
            delay={i * 0.08}
            className={cn("h-full", spans[i])}
          >
            <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-300 hover:border-primary/30 hover:shadow-soft-lg">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <feature.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
                {feature.title}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>

              {i === 0 && <LmsMock />}
              {i === 3 && <AutomationMock />}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function LmsMock() {
  const modules = [
    { name: "Introduction & Setup", done: true },
    { name: "Core Concepts", done: true },
    { name: "Building Real Projects", done: false },
  ];
  return (
    <div className="mt-6 space-y-2.5">
      {modules.map((m, i) => (
        <motion.div
          key={m.name}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 + i * 0.1 }}
          className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3"
        >
          <span className="flex items-center gap-2.5 text-sm">
            <BookOpen className="size-4 text-muted-foreground" /> {m.name}
          </span>
          {m.done ? (
            <CheckCircle2 className="size-5 text-success" />
          ) : (
            <span className="text-xs font-medium text-muted-foreground">Up next</span>
          )}
        </motion.div>
      ))}
    </div>
  );
}

function AutomationMock() {
  const steps = ["Enquiry submitted", "WhatsApp to counsellor", "SMS + email confirmation"];
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      {steps.map((s, i) => (
        <motion.div
          key={s}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 + i * 0.12 }}
          className="flex items-center gap-2"
        >
          <span className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs font-medium">
            {s}
          </span>
          {i < steps.length - 1 && <span className="text-muted-foreground">→</span>}
        </motion.div>
      ))}
    </div>
  );
}
