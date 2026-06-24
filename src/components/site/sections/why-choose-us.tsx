"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/site/section-heading";
import { StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { whyChooseUs } from "@/data/marketing";
import { cn } from "@/lib/utils";

export function WhyChooseUs() {
  return (
    <section id="why" className="container scroll-mt-24 py-20 lg:py-28">
      <SectionHeading
        eyebrow="Why IICE Kalinga"
        title={
          <>
            Everything you need to{" "}
            <span className="text-gradient">go further</span>
          </>
        }
        description="A learning experience engineered around outcomes — expert guidance, recognised credentials, and a placement engine that works for you."
      />

      <StaggerGroup className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {whyChooseUs.map((item) => (
          <StaggerItem key={item.title} className="h-full">
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="group relative h-full overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-soft-lg"
            >
              <div
                className={cn(
                  "pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gradient-to-br opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100",
                  item.accent,
                )}
              />
              <div className="relative">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-border bg-background text-primary shadow-soft transition-transform duration-300 group-hover:scale-110 group-hover:border-primary/30">
                  <item.icon className="size-6" />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </motion.div>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}
