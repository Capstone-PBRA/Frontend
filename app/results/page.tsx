// Shows how close the house is to net zero and its yearly energy balance

import ResultsView from "@/components/results/ResultsView";

export default function ResultsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-12 font-heading">
      <h1 className="text-5xl text-deep-green md:text-6xl">Results</h1>
      <div className="mt-8">
        <ResultsView />
      </div>
    </main>
  );
}