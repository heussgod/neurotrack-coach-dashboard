import { FlaskConical, ShieldCheck, TrendingDown } from "lucide-react";

import { cn } from "@/lib/utils";

const proofPoints = [
  {
    label: "Controlled trials",
    value: "10 cushioned vs 10 non-cushioned",
    icon: FlaskConical,
  },
  {
    label: "Observed reduction",
    value: "69.4% less pin deformation",
    icon: TrendingDown,
  },
  {
    label: "Prototype takeaway",
    value: "11 vs 36 deformed pins",
    icon: ShieldCheck,
  },
];

export function ProofStrip({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "rounded-lg border border-cyan-300/12 bg-[linear-gradient(90deg,rgba(103,232,249,0.09),rgba(15,23,42,0.28))] px-4 py-4 shadow-[0_18px_42px_rgba(2,6,23,0.14)]",
        className,
      )}
    >
      <div className="grid gap-4 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-cyan-200/80">
            Prototype evidence
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">
            Cushion trials showed a measurable reduction in observed hardware deformation.
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {proofPoints.map((point) => {
            const Icon = point.icon;

            return (
              <div key={point.label} className="border-l border-white/10 pl-4">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                  <Icon className="h-3.5 w-3.5 text-cyan-200" />
                  {point.label}
                </div>
                <p className="mt-2 text-sm font-medium leading-6 text-white">{point.value}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
