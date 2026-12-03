// Shows how close the house is to net zero and its yearly energy balance

import { Suspense } from "react";
import ResultsLoader from "@/components/results/ResultsLoader";

export default function ResultsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-12 font-heading">
      <h1 className="text-5xl text-deep-green md:text-6xl">Results</h1>
      <div className="mt-8">
        {/* ResultsLoader reads ?run= from the URL, which needs a Suspense boundary */}
        <Suspense fallback={<p className="text-xl text-muted-grey">Loading results…</p>}>
          <ResultsLoader />
        </Suspense>
      </div>
    </main>
  );
}