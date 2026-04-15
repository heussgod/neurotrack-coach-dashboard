import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Signal, TrendingUp } from "lucide-react";

import { AnalysisDropzone } from "@/components/neurotrack/analysis-dropzone";
import { Brand } from "@/components/neurotrack/brand";

const heroImage =
  "https://images.pexels.com/photos/13907446/pexels-photo-13907446.jpeg?cs=srgb&dl=pexels-quyn-ph-m-255082234-13907446.jpg&fm=jpg";
const detailImage =
  "https://images.pexels.com/photos/13558754/pexels-photo-13558754.jpeg?cs=srgb&dl=pexels-david-orlando-baez-cunha-311815940-13558754.jpg&fm=jpg";

const coachValue = [
  {
    title: "Immediate intake",
    body: "Drop a session export and generate a coach-ready readout without waiting on a backend pipeline.",
    icon: Signal,
  },
  {
    title: "Higher-confidence focus",
    body: "Surface only the events and athletes most likely to deserve a second look or a reduced heading load.",
    icon: TrendingUp,
  },
  {
    title: "Non-diagnostic framing",
    body: "Keep the conversation on cumulative exposure context, video review, and safer coaching decisions.",
    icon: ShieldCheck,
  },
];

const workflow = [
  "Drop or upload a file",
  "Parse structured event rows",
  "Surface athletes and alerts",
  "Open live dashboard context",
  "Review athlete detail",
  "Export the session brief",
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#07101a] text-white">
      <section className="relative overflow-hidden">
        <Image
          src={heroImage}
          alt="Soccer players stretching during training"
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 object-cover object-[center_22%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,11,19,0.94)_0%,rgba(6,11,19,0.86)_35%,rgba(6,11,19,0.68)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,11,19,0.22)_0%,rgba(6,11,19,0.78)_54%,#07101a_100%)]" />

        <div className="relative mx-auto max-w-[1440px] px-4 pt-6 pb-12 sm:px-6 lg:px-8">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <Brand />
            <nav className="flex flex-wrap items-center gap-5 text-sm text-slate-300">
              <Link
                href="/dashboard"
                className="transition hover:text-white"
              >
                Dashboard
              </Link>
              <Link
                href="/athletes/maya-chen"
                className="transition hover:text-white"
              >
                Athlete detail
              </Link>
              <Link
                href="/session-summary"
                className="transition hover:text-white"
              >
                Session summary
              </Link>
            </nav>
          </header>

          <div className="grid gap-12 pt-10 pb-8 xl:grid-cols-[0.78fr_1.22fr] xl:items-start">
            <div className="max-w-[540px] space-y-8 xl:sticky xl:top-10">
              <div className="space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-cyan-200/85">
                  BE428 prototype
                </p>
                <h1 className="text-4xl font-semibold leading-[1.02] text-white md:text-[3.6rem]">
                  Drop a session file. Get a coach-ready exposure brief.
                </h1>
                <p className="max-w-[520px] text-lg leading-8 text-slate-200">
                  NeuroTrack turns CSV, JSON, and raw prototype exports into a fast summary of
                  athlete load, higher-confidence events, and who may need review next.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
                >
                  Open full dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/session-summary"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/6 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  View session recap
                </Link>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="flex items-start gap-3 text-sm leading-6 text-slate-300">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  First summary appears directly from the uploaded file.
                </div>
                <div className="flex items-start gap-3 text-sm leading-6 text-slate-300">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  Higher-confidence events stay easy to scan.
                </div>
                <div className="flex items-start gap-3 text-sm leading-6 text-slate-300">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  Exposure context stays non-diagnostic and coach-facing.
                </div>
              </div>
            </div>

            <div className="min-w-0 pt-1">
              <AnalysisDropzone />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-8">
        <section className="grid gap-6 border-t border-white/8 py-12 lg:grid-cols-3">
          {coachValue.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="space-y-3 border-l border-white/10 pl-5">
                <Icon className="h-5 w-5 text-cyan-200" />
                <h2 className="text-lg font-semibold text-white">{item.title}</h2>
                <p className="max-w-sm text-sm leading-7 text-slate-300">{item.body}</p>
              </div>
            );
          })}
        </section>

        <section className="grid gap-10 border-t border-white/8 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
          <div className="space-y-5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-cyan-200/85">
              Coach workflow
            </p>
            <h2 className="text-3xl font-semibold text-white">
              The first step now leads the whole experience.
            </h2>
            <p className="max-w-[560px] text-base leading-8 text-slate-300">
              Start from the file, then let the dashboard, athlete detail, and session summary
              deepen the story. That keeps the product easy to demo and easy to understand in under
              ten seconds.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              {workflow.map((step, index) => (
                <div key={step} className="border-l border-white/10 pl-4">
                  <p className="text-sm text-slate-500">0{index + 1}</p>
                  <p className="mt-2 text-base font-medium text-white">{step}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white transition hover:bg-white/[0.07]"
              >
                Open dashboard
              </Link>
              <Link
                href="/session-summary"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white transition hover:bg-white/[0.07]"
              >
                Open session summary
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-white/10 bg-white/4">
            <Image
              src={detailImage}
              alt="Soccer drill setup with cones and a ball"
              width={1200}
              height={1200}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-[420px] w-full object-cover"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
