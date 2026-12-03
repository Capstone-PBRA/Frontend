// Converts a run and its recommendations into the numbers ResultsView displays

import type { RecommendationsResponse, Run } from "./types";
import { humanize } from "./fieldMap";

export type ResultsData = {
  statusLabel: string;
  energyUsed: number;        // kWh / year
  energyGenerated: number;   // kWh / year
  heatingIntensity: number;  // kWh / m² / year
  topHeatLoss: { label: string; share: number } | null;
  priority: string | null;   // top recommended upgrade
  projectId: string | null;
};

export const SAMPLE_DATA: ResultsData = {
  statusLabel: "Not net zero",
  energyUsed: 26860,
  energyGenerated: 6708,
  heatingIntensity: 88,
  topHeatLoss: { label: "Air leakage + ventilation", share: 36 },
  priority: "Envelope & airtightness priority",
  projectId: null,
};

export function toResultsData(run: Run, recs: RecommendationsResponse | null): ResultsData {
  const balance = run.outputs["5.1"].all_energy; // Net-zero balance, all energy
  const loss = run.outputs["2.1"];                // Heat loss by component
  const [topKey, topKwh] = Object.entries(loss.by_component_kwh).sort((a, b) => b[1] - a[1])[0] ?? [];

  return {
    statusLabel: run.status_label,
    energyUsed: Math.round(balance.consumption_kwh),
    energyGenerated: Math.round(balance.generation_kwh),
    heatingIntensity: Math.round(run.outputs["2.3"].demand_intensity_kwh_per_m2),
    topHeatLoss:
      topKey && loss.total_kwh > 0
        ? { label: humanize(topKey), share: Math.round((topKwh / loss.total_kwh) * 100) }
        : null,
    priority: recs?.recommendations[0]?.title ?? null,
    projectId: run.project_id,
  };
}