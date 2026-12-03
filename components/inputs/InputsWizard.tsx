// Manages the house input wizard which allows users to enter building details, move between steps,
// clear their answers, and proceed to the energy estimate.

"use client";
import { useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, RotateCcw, Trash2, type LucideIcon } from "lucide-react";
import Stepper, { STEPS } from "./Stepper";
import { TextField, SelectField } from "./Fields";

// Form State
type Inputs = {
  // Step 1: The Basics (required)
  latitude: string; longitude: string; floorArea: string;
  floors: string; orientation: string; typology: string;
  // Step 2: Building & Envelope (optional)
  storeyHeight: string; wallRsi: string; roofRsi: string; windowToWall: string; airLeakage: string;
  // Step 3: Systems & HVAC (optional)
  heatingSystem: string; ventilation: string; heatingSetpoint: string; hotWater: string;
  // Step 4: Roof & Operating (optional)
  pvSize: string; roofPitch: string; roofFacing: string; occupants: string;
};

type Key = keyof Inputs;

// Dropdown Options
type Option = { value: string; label: string };
const opts = (...labels: string[]): Option[] =>
  labels.map((l) => ({ value: l.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: l }));

const ORIENTATIONS = opts("N", "NE", "E", "SE", "S", "SW", "W", "NW");

const TYPOLOGIES = opts("Bungalow", "Two-storey");
const HEATING_SYSTEMS = opts("Gas furnace", "Electric baseboard", "Air-source heat pump", "Ground-source heat pump");
const VENTILATION = opts("Exhaust only", "HRV", "ERV");
const HOT_WATER = opts("Gas tank", "Electric tank", "Tankless gas", "Heat pump water heater");


type FieldDef = {
  key: Key;
  label: string;
  options?: Option[];          // present → dropdown, absent → number input
  placeholder?: string;
  min?: number; max?: number; step?: number | "any";
  required?: boolean;
};

type StepDef = {
  description: string;
  clearIcon: LucideIcon;
  placeholder?: string;        // applied to every field in the step unless the field sets its own
  note?: string;               // shown under the fields
  fields: FieldDef[];
};

const OPTIONAL_DESCRIPTION =
  "Optional: Default values will be applied if left empty";

const STEP_CONFIG: StepDef[] = [
  {
    description:
      "These six core parameters establish your baseline building energy model. These values are required, while the remaining pages are optional.",
    clearIcon: Trash2,
    fields: [
      { key: "latitude", label: "Latitude", placeholder: "e.g. 51.22", step: "any", required: true },
      { key: "longitude", label: "Longitude", placeholder: "e.g. -114.07", step: "any", required: true },
      { key: "floorArea", label: "Heated floor area", placeholder: "e.g. 200", min: 1, required: true },
      { key: "floors", label: "Floors above grade", placeholder: "e.g. 2", min: 1, max: 4, required: true },
      { key: "orientation", label: "Front orientation", options: ORIENTATIONS, required: true },
      { key: "typology", label: "Building typology", options: TYPOLOGIES, required: true },
    ],
  },
  {
    description: OPTIONAL_DESCRIPTION,
    clearIcon: RotateCcw,
    fields: [
      { key: "storeyHeight", label: "Storey height (m)", min: 0, step: 0.01 },
      { key: "wallRsi", label: "Wall insulation (RSI)", min: 0, step: 0.01 },
      { key: "roofRsi", label: "Roof insulation (RSI)", min: 0, step: 0.01 },
      { key: "windowToWall", label: "Window-to-wall ratio (%)", min: 0, max: 100, step: 1 },
      { key: "airLeakage", label: "Air leakage (ACH50)", min: 0, step: 0.1 },
    ],
  },
  {
    description: OPTIONAL_DESCRIPTION,
    clearIcon: RotateCcw,
    fields: [
      { key: "heatingSystem", label: "Heating system", options: HEATING_SYSTEMS },
      { key: "ventilation", label: "Ventilation", options: VENTILATION },
      { key: "heatingSetpoint", label: "Heating setpoint (°C)", step: 0.5 },
      { key: "hotWater", label: "Hot-water system", options: HOT_WATER },
    ],
  },
  {
    description: OPTIONAL_DESCRIPTION,
    clearIcon: RotateCcw,
    placeholder: "Optional",
    fields: [
      { key: "pvSize", label: "Solar PV size (kWp)", min: 0, step: 0.1 },
      { key: "roofPitch", label: "Roof pitch (°)", min: 0, max: 90, step: 1 },
      { key: "roofFacing", label: "Roof facing", options: ORIENTATIONS },
      { key: "occupants", label: "Occupants", min: 1, step: 1 },
    ],
  },
];

const EMPTY = Object.fromEntries(
  STEP_CONFIG.flatMap((s) => s.fields.map((f) => [f.key, ""]))
) as Inputs;

export default function InputsWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [inputs, setInputs] = useState<Inputs>(EMPTY);

  const current = STEP_CONFIG[step];
  const isLast = step === STEPS.length - 1;
  const ClearIcon = current.clearIcon;

  const bind = (key: Key) => ({
    value: inputs[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setInputs((prev) => ({ ...prev, [key]: e.target.value })),
  });

  // Clears only the fields on the current step
  const clearStep = () =>
    setInputs((prev) => {
      const next = { ...prev };
      current.fields.forEach((f) => (next[f.key] = ""));
      return next;
    });

  return (
    <div className="space-y-8">
      <Stepper current={step} onSelect={setStep} />

      <section className="rounded-2xl border border-sand bg-surface p-8">
        <div className="flex items-start justify-between gap-6 border-b border-sand pb-4">
          <div>
            <h2 className="text-4xl text-deep-green">Step {step + 1}: {STEPS[step]}</h2>
            <p className="mt-2 max-w-2xl text-muted-grey">{current.description}</p>
          </div>
          <button
            type="button"
            onClick={clearStep}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-soft-beige px-5 py-3 text-dark-text hover:bg-sand"
          >
            <ClearIcon className="size-4" aria-hidden /> Clear all
          </button>
        </div>

        <div className="mt-6 grid gap-x-12 gap-y-5 md:grid-cols-2">
          {current.fields.map(({ key, label, options, placeholder, min, max, step: inc, required }) => {
            const ph = placeholder ?? current.placeholder;
            return options ? (
              <SelectField
                key={key} id={key} label={label} options={options}
                placeholder={ph} required={required} {...bind(key)}
              />
            ) : (
              <TextField
                key={key} id={key} label={label} type="number" inputMode="decimal"
                placeholder={ph} min={min} max={max} step={inc} required={required} {...bind(key)}
              />
            );
          })}
        </div>

        {current.note && (
          <p className="mt-6 rounded-xl bg-soft-sage/60 px-5 py-3 text-sm text-deep-green">{current.note}</p>
        )}
      </section>

      <div className="flex items-start justify-between">
        <button
          type="button"
          onClick={() => (step === 0 ? router.push("/") : setStep(step - 1))}
          className="flex items-center gap-2 rounded-full border border-sand px-6 py-3 text-dark-text hover:bg-soft-beige"
        >
          <ChevronLeft className="size-4" /> Back
        </button>

        <div className="flex flex-col items-end gap-3">
          <button
            type="button"
            onClick={() => (isLast ? router.push("/results") : setStep(step + 1))}
            className="flex items-center gap-2 rounded-full bg-forest-green px-7 py-3 text-white hover:bg-deep-green"
          >
            {isLast ? "Run estimate" : `Next: ${STEPS[step + 1]}`} <ArrowRight className="size-4" />
          </button>
          <Link href="/results" className="flex items-center gap-1 text-sm text-dark-text hover:underline">
            Run estimate with defaults <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}