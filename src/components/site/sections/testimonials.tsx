"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { testimonials } from "@/data/marketing";
import { cn } from "@/lib/utils";

export function Testimonials() {
  const [index, setIndex] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const reduce = useReducedMotion();
  const count = testimonials.length;

  const go = React.useCallback(
    (next: number) => {
      setDir(next > index ? 1 : -1);
      setIndex((next + count) % count);
    },
    [index, count],
  );

  React.useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => {
      setDir(1);
      setIndex((i) => (i + 1) % count);
    }, 6000);
    return () => clearInterval(id);
  }, [count, reduce]);

  const active = testimonials[index];

  return (
    <section className="relative overflow-hidden py-20 lg:py-28">
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-gradient-radial from-primary/15 to-transparent blur-3xl" />
      <div className="container">
        <SectionHeading
          eyebrow="Success Stories"
          title={
            <>
              Careers, <span className="text-gradient">transformed</span>
            </>
          }
          description="Real outcomes from learners who trusted us with their next chapter."
        />

        <div className="relative mx-auto mt-14 max-w-3xl">
          <div className="relative min-h-[20rem] sm:min-h-[17rem]">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.figure
                key={index}
                custom={dir}
                initial={{ opacity: 0, x: dir * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="card-surface relative flex flex-col gap-6 rounded-3xl p-8 sm:p-10"
              >
                <Quote className="size-10 text-primary/30" />
                <blockquote className="font-display text-xl font-medium leading-relaxed tracking-tight sm:text-2xl">
                  “{active.quote}”
                </blockquote>
                <figcaption className="flex items-center gap-4">
                  <Image
                    src={active.avatar}
                    alt={active.name}
                    width={52}
                    height={52}
                    className="rounded-full border-2 border-background object-cover shadow-soft"
                    style={{ width: 52, height: 52 }}
                  />
                  <div>
                    <p className="font-semibold">{active.name}</p>
                    <p className="text-sm text-muted-foreground">{active.role}</p>
                  </div>
                  <div className="ml-auto hidden items-center gap-0.5 sm:flex">
                    {Array.from({ length: active.rating }).map((_, i) => (
                      <Star key={i} className="size-4 fill-warning text-warning" />
                    ))}
                  </div>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex items-center justify-center gap-5">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => go(index - 1)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
            >
              <ChevronLeft className="size-5" />
            </button>

            <div className="flex items-center gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to testimonial ${i + 1}`}
                  onClick={() => go(i)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300 cursor-pointer",
                    i === index ? "w-7 bg-gradient-brand" : "w-2 bg-border hover:bg-muted-foreground/40",
                  )}
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => go(index + 1)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
