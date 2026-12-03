// Reads ?run= from the URL, fetches the run and its recommendations, and hands them to ResultsView.
// With no ?run=, it shows the sample values.

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api, ApiError } from "@/lib/api/client";
import { SAMPLE_DATA, toResultsData, type ResultsData } from "@/lib/api/results";
import ResultsView from "./ResultsView";

type State = { runId: string; data?: ResultsData; error?: string };

export default function ResultsLoader() {
  const params = useSearchParams();
  const runId = params.get("run");
  const projectId = params.get("project");
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    if (!runId) return;
    let cancelled = false;
    Promise.all([api.getRun(runId), api.recommendations(runId).catch(() => null)])
      .then(([run, recs]) => {
        if (cancelled) return;
        const data = toResultsData(run, recs);
        setState({ runId, data: { ...data, projectId: projectId ?? data.projectId } });
      })
      .catch((e) => {
        if (!cancelled) setState({ runId, error: e instanceof ApiError ? e.message : "Couldn't load these results." });
      });
    return () => {
      cancelled = true;
    };
  }, [runId, projectId]);

  if (!runId) return <ResultsView data={SAMPLE_DATA} sample />;

  if (!state || state.runId !== runId) {
    return <p className="text-xl text-muted-grey">Loading results… (the first call can take ~20 s)</p>;
  }

  if (state.error || !state.data) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-xl bg-soft-beige px-5 py-3 text-dark-text">{state.error}</p>
        <Link href="/inputs" className="inline-flex rounded-full border border-sand px-6 py-3 text-dark-text hover:bg-soft-beige">
          Back to Inputs
        </Link>
      </div>
    );
  }

  return <ResultsView data={state.data} />;
}