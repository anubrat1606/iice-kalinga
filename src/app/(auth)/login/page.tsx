import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your IICE Kalinga account.",
};

export default function LoginPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-muted-foreground">
          Sign in to continue to your dashboard.
        </p>
      </div>
      <AuthForm mode="login" />
      <p className="mt-8 text-center text-sm text-muted-foreground">
        New to IICE Kalinga?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
