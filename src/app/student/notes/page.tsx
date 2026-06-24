import type { Metadata } from "next";
import {
  Download,
  ExternalLink,
  FileText,
  FileType2,
  Lock,
  Presentation,
  Video,
} from "lucide-react";
import { PageHeading } from "@/components/portal/page-header";
import { resourceLibrary } from "@/data/student";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Notes & Library" };

const typeMeta: Record<string, { icon: React.ComponentType<{ className?: string }>; cls: string }> = {
  PDF: { icon: FileText, cls: "bg-rose-500/10 text-rose-500" },
  PPT: { icon: Presentation, cls: "bg-amber-500/10 text-amber-500" },
  DOCX: { icon: FileType2, cls: "bg-info/10 text-info" },
  Video: { icon: Video, cls: "bg-violet-500/10 text-violet-500" },
  Drive: { icon: ExternalLink, cls: "bg-emerald-500/10 text-emerald-500" },
};

export default function StudentNotesPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Notes & Library"
        description="Curated resources for the courses you're enrolled in."
      />

      <div className="flex items-center gap-2 rounded-xl border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
        <Lock className="size-4 text-primary" />
        You have access to resources for your <span className="font-medium text-foreground">3 enrolled courses</span>.
      </div>

      <div className="space-y-8">
        {resourceLibrary.map((course) => (
          <section key={course.course}>
            <h2 className="font-display text-lg font-semibold tracking-tight">{course.course}</h2>
            <div className="mt-4 space-y-5">
              {course.modules.map((mod) => (
                <div key={mod.title} className="card-surface p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{mod.title}</p>
                  <ul className="mt-3 divide-y divide-border">
                    {mod.resources.map((r) => {
                      const meta = typeMeta[r.type] ?? typeMeta.PDF;
                      const isLink = r.type === "Drive";
                      return (
                        <li key={r.name}>
                          <button
                            type="button"
                            className="group flex w-full items-center gap-3.5 py-3 text-left transition-colors cursor-pointer"
                          >
                            <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl", meta.cls)}>
                              <meta.icon className="size-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium transition-colors group-hover:text-primary">
                                {r.name}
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {r.type} · {r.size}
                              </span>
                            </span>
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors group-hover:bg-accent group-hover:text-primary">
                              {isLink ? <ExternalLink className="size-4" /> : <Download className="size-4" />}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
