"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton({ label = "Download / Print" }: { label?: string }) {
  return (
    <Button variant="gradient" onClick={() => window.print()}>
      <Printer className="size-4" /> {label}
    </Button>
  );
}
