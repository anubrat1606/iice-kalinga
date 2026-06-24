import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-radial-faded opacity-50" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 size-96 -translate-x-1/2 rounded-full bg-gradient-radial from-primary/20 to-transparent blur-3xl" />

      <Link href="/" className="mb-10">
        <Logo />
      </Link>

      <span className="inline-flex size-16 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-soft">
        <Compass className="size-8" />
      </span>
      <h1 className="mt-8 font-display text-7xl font-extrabold tracking-tight text-gradient">404</h1>
      <p className="mt-4 font-display text-2xl font-bold">This page took a detour</p>
      <p className="mt-2 max-w-md text-muted-foreground">
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="gradient" size="lg">
          <Link href="/">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/courses">Browse courses</Link>
        </Button>
      </div>
    </main>
  );
}
