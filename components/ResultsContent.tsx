"use client";

import { useState } from "react";
import Link from "next/link";
import { exampleResults as results } from "@/data/exampleResults";

export default function ResultsContent() {
  const [tab, setTab] = useState("Summary");

  return (
    <div>
      <div className="mt-7 flex gap-6 border-b border-[#e1d7c9] text-sm">
        {["Summary", "Details"].map((name) => (
          <button
            type="button"
            key={name}
            onClick={() => setTab(name)}
            className={"border-b-2 pb-3 " +
              (tab === name ? "border-[#4b5136] font-semibold" : "border-transparent text-[#7b766a]")}
          >{name}</button>
        ))}
      </div>

      {tab === "Summary" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-6 border-b border-[#e1d7c9] py-9">
            <div className="flex items-baseline gap-3">
              <strong className="font-serif text-7xl text-[#4b5136] sm:text-8xl">{results.deficitPercent}%</strong>
              <span className="font-serif italic text-[#817a6c]">from net zero</span>
            </div>
            <p className="max-w-sm font-serif text-base leading-7 text-[#4d483c]">
              Your house generates {results.coveragePercent}% of the energy it uses each year. The remaining {results.deficitPercent}% must come from other sources.
            </p>
            <div className="w-full">
              <div className="h-2 overflow-hidden rounded-full bg-[#e4d7c3]">
                <div className="h-full rounded-full bg-[#727a54]" style={{ width: `${results.coveragePercent}%` }} />
              </div>
              <p className="mt-2 text-right text-xs text-[#827a6c]">{results.deficitPercent}% deficit</p>
            </div>
          </div>

          <h2 className="mt-8 font-serif text-xl">Your yearly energy balance</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div>
              <p className="mb-2 text-xs">Energy used</p>
              <div className="flex min-h-44 flex-col rounded-md bg-[#4b5136] p-6 text-[#fbf8f1]">
                <p className="font-mono text-4xl font-semibold tracking-wide">{results.energyUsed.toLocaleString()}</p>
                <p className="mt-1 font-mono text-xs">kWh / year</p>
                <p className="mt-auto pt-5 text-xs text-[#d9dacd]">Electricity and gas combined.</p>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs">Energy generated</p>
              <div className="flex min-h-44 flex-col rounded-md bg-[#4b5136] p-6 text-[#fbf8f1]">
                <p className="font-mono text-4xl font-semibold tracking-wide">{results.energyGenerated.toLocaleString()}</p>
                <p className="mt-1 font-mono text-xs">kWh / year</p>
                <p className="mt-auto pt-5 text-xs text-[#d9dacd]">Electricity from your solar panels.</p>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs">Energy still needed</p>
              <div className="flex min-h-44 flex-col rounded-md bg-[#4b5136] p-6 text-[#fbf8f1]">
                <p className="font-mono text-4xl font-semibold tracking-wide">{results.energyStillNeeded.toLocaleString()}</p>
                <p className="mt-1 font-mono text-xs">kWh / year</p>
                <p className="mt-auto pt-5 text-xs text-[#d9dacd]">Energy used minus energy generated.</p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 border-t border-[#e1d7c9] pt-7 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs">Heating the house</p>
              <div className="rounded-md border border-[#e2d7c8] bg-[#fcfaf6] p-5">
                <div className="flex items-center gap-5">
                  <div className="shrink-0">
                    <strong className="font-serif text-4xl text-[#4b5136]">{results.heatingIntensity}</strong>
                    <p className="mt-1 font-mono text-[10px] text-[#80796c]">kWh / m² / year</p>
                  </div>
                  <p className="text-xs leading-5 text-[#766e60]">Heat needed per square metre of floor area each year.</p>
                </div>
                <Link href="/compare" className="mt-5 block border-t border-[#e9dfd2] pt-4 text-xs text-[#4b5136] hover:underline">
                  Compare with a baseline →
                </Link>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs">Where the most heat escapes</p>
              <div className="flex min-h-35 flex-col justify-center rounded-md border border-[#e2d7c8] bg-[#fcfaf6] p-5">
                <h3 className="font-serif text-lg text-[#4b5136]">{results.largestLoss}</h3>
                <p className="mt-2 text-xs leading-5 text-[#766e60]">Accounts for {results.lossPercent}% of the house&apos;s total heat loss.</p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="mt-8 space-y-6">
          <div>
            <h2 className="font-serif text-2xl">Energy details</h2>
            <p className="mt-2 text-sm text-[#766e60]">Example annual values, including the two energy sources and heat-loss information.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-md border border-[#e2d7c8] bg-[#fcfaf6] p-6">
              <p className="text-sm text-[#706859]">Electricity use</p>
              <p className="mt-2 font-mono text-3xl text-[#4b5136]">{results.electricity.toLocaleString()} <span className="text-xs">kWh/year</span></p>
            </div>
            <div className="rounded-md border border-[#e2d7c8] bg-[#fcfaf6] p-6">
              <p className="text-sm text-[#706859]">Natural gas use</p>
              <p className="mt-2 font-mono text-3xl text-[#4b5136]">{results.gas.toLocaleString()} <span className="text-xs">kWh/year</span></p>
            </div>
          </div>
          <div className="rounded-md border border-[#e2d7c8] bg-[#fcfaf6] p-6">
            <h3 className="font-serif text-xl">Heat-loss insight</h3>
            <p className="mt-2 text-sm text-[#706859]">{results.largestLoss} contributes {results.lossPercent}% of the example heat loss.</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e4d7c3]">
              <div className="h-full rounded-full bg-[#727a54]" style={{ width: `${results.lossPercent}%` }} />
            </div>
          </div>
          <Link href="/inputs" className="inline-block rounded-md bg-[#4b5136] px-5 py-3 text-sm font-semibold text-white">Edit house inputs →</Link>
        </div>
      )}

      <p className="mt-8 text-xs text-[#7c7567]">Sample values only — no backend calculations are connected to this frontend.</p>
    </div>
  );
}
