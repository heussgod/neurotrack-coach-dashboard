import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AnalysisDropzone } from "@/components/neurotrack/analysis-dropzone";
import { CoachShell } from "@/components/neurotrack/coach-shell";
import { ProofStrip } from "@/components/neurotrack/proof-strip";
import { LiveBadge, SectionSurface } from "@/components/neurotrack/surface";

export default function IntakePage() {
  return (
    <CoachShell
      eyebrow="Session intake"
      title="Analyze a fresh export"
      description="Upload a CSV or JSON export when you want a quick coach-facing readout from new prototype data."
      headerActions={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.04] px-3 py-2 text-sm font-medium text-white transition hover:bg-white/[0.07]"
            >
              Open dashboard
            </Link>
            <Link
              href="/session-summary"
              className="inline-flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.04] px-3 py-2 text-sm font-medium text-white transition hover:bg-white/[0.07]"
            >
              Open session summary
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <LiveBadge live={false} />
        </div>
      }
    >
      <div className="space-y-6">
        <ProofStrip />

        <div className="grid gap-6 xl:grid-cols-[1.14fr_0.86fr]">
          <AnalysisDropzone />

          <SectionSurface
            eyebrow="What works now"
            title="Real export support is sharper"
            description="The intake flow now handles full CSV row counts, numeric confidence fields, and metadata-only JSON session files."
          >
            <div className="space-y-4 text-sm leading-7 text-slate-300">
              <p>CSV event logs are analyzed immediately for athlete load, review status, and direction mix.</p>
              <p>JSON metadata files return session context and event totals, then prompt for the paired CSV log.</p>
              <p>Other files are still accepted and staged so the intake flow never dead-ends on upload.</p>
            </div>
          </SectionSurface>
        </div>
      </div>
    </CoachShell>
  );
}
