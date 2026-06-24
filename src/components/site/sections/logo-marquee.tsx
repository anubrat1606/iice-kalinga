import { trustedBy } from "@/data/marketing";

export function LogoMarquee() {
  const row = [...trustedBy, ...trustedBy];
  return (
    <section className="border-y border-border bg-card/30 py-10">
      <div className="container">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Our learners build careers at
        </p>
        <div className="group relative mt-6 overflow-hidden mask-x-faded">
          <div className="flex w-max animate-marquee items-center gap-12 pause-on-hover">
            {row.map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="select-none whitespace-nowrap font-display text-xl font-bold tracking-tight text-muted-foreground/70 transition-colors hover:text-foreground"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
