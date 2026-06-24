import Link from "next/link";
import { ArrowLeft, BadgeCheck, GraduationCap, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/theme-toggle";

const highlights = [
  { icon: GraduationCap, text: "Learn from industry-expert mentors" },
  { icon: BadgeCheck, text: "Earn QR-verified certifications" },
  { icon: ShieldCheck, text: "Bank-grade security & privacy" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-primary to-fuchsia-700 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-30" />
        <div className="pointer-events-none absolute -left-20 top-1/3 size-80 rounded-full bg-white/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 size-72 rounded-full bg-fuchsia-400/30 blur-3xl" />

        <Link href="/" className="relative">
          <Logo />
        </Link>

        <div className="relative max-w-md text-white">
          <h2 className="font-display text-4xl font-bold leading-tight tracking-tight">
            Your gateway to a career you'll love.
          </h2>
          <p className="mt-4 text-white/80">
            Join 12,500+ learners building real skills, shipping real projects, and landing
            real jobs with IICE Kalinga.
          </p>
          <ul className="mt-8 space-y-4">
            {highlights.map((h) => (
              <li key={h.text} className="flex items-center gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                  <h.icon className="size-[1.1rem]" />
                </span>
                <span className="text-sm font-medium text-white/90">{h.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/60">
          © {new Date().getFullYear()} IICE Kalinga. All rights reserved.
        </p>
      </div>

      {/* Form panel */}
      <div className="relative flex flex-col">
        <div className="flex items-center justify-between p-5 lg:p-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back home
          </Link>
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <Logo withWordmark={false} />
            </div>
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
