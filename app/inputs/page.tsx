// Displays the input page with the required and optional fields.
// Also loads the InputsWizard component where users enter their house details.

import InputsWizard from "@/components/inputs/InputsWizard";

export default function InputsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-12 font-heading">
      <h1 className="text-5xl text-deep-green md:text-6xl">Describe the house</h1>
      <p className="mt-3 max-w-3xl text-xl text-muted-grey">
        Fill in the five required fields. Optional values with be filled in with defaults.
      </p>
      <div className="mt-10">
        <InputsWizard />
      </div>
    </main>
  );
}