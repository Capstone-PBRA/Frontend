// Includes the Summary/Details switch, net-zero gap, yearly energy balance cards and next actions

"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, Flame, PlugZap, Sun, Wind, Zap, type LucideIcon } from "lucide-react";
import type { ResultsData } from "@/lib/api/results";

const fmt = (n: number) => n.toLocaleString("en-CA");

const cardClass = "flex flex-col rounded-2xl border border-sand bg-surface p-6";

function CardHeader({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-full bg-soft-sage text-deep-green">
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className="text-lg text-dark-text">{title}</h3>
    </div>
  );
}

function CardFooter({ children }: { children: ReactNode }) {
  return (
    <div className="mt-auto pt-6">
      <div className="border-t border-sand pt-4">{children}</div>
    </div>
  );
}

function StatCard({ icon, title, value, unit, note }: {
  icon: LucideIcon; title: string; value: number; unit: string; note: string;
}) {
  return (
    <article className={cardClass}>
      <CardHeader icon={icon} title={title} />
      <p className="mt-6 text-5xl text-deep-green tabular-nums">{fmt(value)}</p>
      <p className="mt-1 text-sm text-muted-grey">{unit}</p>
      <CardFooter>
        <p className="text-muted-grey">{note}</p>
      </CardFooter>
    </article>
  );
}

export default function ResultsView({ data, sample = false }: { data: ResultsData; sample?: boolean }) {
  const [tab, setTab] = useState<"summary" | "details">("summary");

  const { energyUsed, energyGenerated, heatingIntensity, topHeatLoss, priority, statusLabel, projectId } = data;
  const stillNeeded = Math.max(energyUsed - energyGenerated, 0);
  const coveredPct = energyUsed > 0 ? Math.round((energyGenerated / energyUsed) * 100) : 0;
  const barPct = Math.min(coveredPct, 100);
  const pastNetZero = coveredPct >= 100; // a real run can generate MORE than it uses
  const headlinePct = pastNetZero ? coveredPct - 100 : 100 - coveredPct;

  return (
    <div className="space-y-10">
      <div role="tablist" className="inline-flex rounded-full border border-sand bg-surface p-1">
        {(["summary", "details"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-7 py-3 text-base capitalize transition-colors ${
              tab === t ? "bg-forest-green text-white" : "text-dark-text hover:bg-soft-beige"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "summary" ? (
        <>
          {/* Net-zero gap */}
          <section className="rounded-2xl border border-sand bg-surface p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <span className="inline-flex rounded-full bg-soft-sage px-4 py-1.5 text-sm text-deep-green">{statusLabel}</span>
                <p className="mt-4 flex items-baseline gap-3">
                  <span className="text-7xl text-deep-green tabular-nums">{headlinePct}%</span>
                  <span className="text-xl italic text-muted-grey">{pastNetZero ? "past net zero" : "from net zero"}</span>
                </p>
              </div>
              <p className="max-w-sm text-muted-grey">
                {pastNetZero
                  ? `Your house generates ${coveredPct}% of the energy it uses each year.`
                  : `Your house generates ${coveredPct}% of the energy it uses each year. The remaining ${headlinePct}% must come from other sources.`}
              </p>
            </div>
            <div
              role="progressbar"
              aria-label="Share of yearly energy generated on site"
              aria-valuenow={barPct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-8 h-3 overflow-hidden rounded-full bg-soft-beige"
            >
              <div className="h-full rounded-full bg-forest-green" style={{ width: `${barPct}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-sm text-muted-grey">
              <span>{coveredPct}% generated</span>
              <span>{pastNetZero ? "Surplus" : `${headlinePct}% deficit`}</span>
            </div>
          </section>

          {/* Yearly energy balance */}
          <section aria-labelledby="balance-heading" className="space-y-6">
            <h2 id="balance-heading" className="text-3xl text-deep-green">Your yearly energy balance:</h2>

            <div className="grid gap-6 md:grid-cols-3">
              <StatCard icon={Zap} title="Energy used" value={energyUsed} unit="kWh / year"
                note="Electricity and gas combined." />
              <StatCard icon={Sun} title="Energy generated" value={energyGenerated} unit="kWh / year"
                note="Electricity from your solar panels." />
              <StatCard icon={PlugZap} title="Energy still needed" value={stillNeeded} unit="kWh / year"
                note="Energy used minus energy generated." />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Heating intensity */}
              <article className={cardClass}>
                <CardHeader icon={Flame} title="Heating the house" />
                <div className="mt-6 flex items-end gap-6">
                  <div>
                    <p className="text-5xl text-deep-green tabular-nums">{heatingIntensity}</p>
                    <p className="mt-1 text-sm text-muted-grey">kWh / m² / year</p>
                  </div>
                  <p className="max-w-xs text-muted-grey">Heat needed per square metre of floor area each year.</p>
                </div>
                <CardFooter>
                  <Link
                    href="/compare"
                    className="inline-flex items-center gap-2 rounded-full border border-sand px-6 py-3 text-dark-text transition-colors hover:bg-soft-beige"
                  >
                    Compare with a baseline <ArrowRight className="size-4" />
                  </Link>
                </CardFooter>
              </article>

              {/* Biggest heat loss */}
              <article className={cardClass}>
                <CardHeader icon={Wind} title="Where the most heat escapes" />
                {topHeatLoss ? (
                  <>
                    <p className="mt-6 text-3xl text-deep-green">{topHeatLoss.label}</p>
                    <p className="mt-2 text-muted-grey">
                      Accounts for <span className="text-dark-text">{topHeatLoss.share}%</span> of the house&apos;s total heat loss.
                    </p>
                  </>
                ) : (
                  <p className="mt-6 text-muted-grey">No heat-loss breakdown for this run.</p>
                )}
                {priority && (
                  <CardFooter>
                    <span className="inline-flex rounded-full bg-soft-sage px-5 py-2.5 text-deep-green">{priority}</span>
                  </CardFooter>
                )}
              </article>
            </div>
          </section>
        </>
      ) : (
        <section className="rounded-2xl border border-sand bg-surface p-8 text-muted-grey">
          Detailed breakdown coming soon.
        </section>
      )}

      {/* Footer actions */}
      <div className="flex flex-col gap-6 border-t border-sand pt-6 md:flex-row md:items-center md:justify-between">
        {sample ? (
          <p className="text-sm italic text-muted-grey">
            Sample values only. Run an estimate from the Inputs page to see your house.
          </p>
        ) : (
          <span />
        )}
        <div className="flex gap-4">
          <Link
            href={projectId ? `/inputs?project=${projectId}` : "/inputs"}
            className="flex items-center gap-2 rounded-full border border-sand px-6 py-3 text-dark-text transition-colors hover:bg-soft-beige"
          >
            <ChevronLeft className="size-4" /> Back to Inputs
          </Link>
          <Link
            href="/compare"
            className="flex items-center gap-2 rounded-full bg-forest-green px-7 py-3 text-white transition-colors hover:bg-deep-green"
          >
            Compare scenarios <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}