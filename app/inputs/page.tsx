import InputsForm from "@/components/InputsForm";

export default function InputsPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Describe the house</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#706b62]">
        Fill in the five required fields. Everything else is optional: leave it blank and the
        documented default is used when the calculation engine is connected.
      </p>
      <InputsForm />
    </main>
  );
}
