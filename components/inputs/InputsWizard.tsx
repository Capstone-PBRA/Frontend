// Manages the house input wizard which allows users to enter building details, move between steps, clear their answers, and run the energy estimate through the API.

"use client";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ChevronLeft, RotateCcw, Trash2, type LucideIcon } from "lucide-react";
import Stepper, { STEPS } from "./Stepper";
import { TextField, SelectField } from "./Fields";
import { api, ApiError } from "@/lib/api/client";
import { useInputFields } from "@/lib/api/useInputFields";
import {
  FIELD_MAP, buildRows, choiceOptions, defaultHint, fromApiRows, stripRows,
  type FormValues, type SourceMap,
} from "@/lib/api/fieldMap";
import type { Flag, InputRows } from "@/lib/api/types";

// Form State (field names live in lib/api/fieldMap.ts)
type Inputs = FormValues;
type Key = keyof Inputs;

// Dropdown Options
type Option = { value: string; label: string };
const opts = (...labels: string[]): Option[] =>
  labels.map((l) => ({ value: l.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: l }));

const ORIENTATIONS = opts("N", "NE", "E", "SE", "S", "SW", "W", "NW");

// Fallbacks if /v1/input-fields can't load
const TYPOLOGIES = choiceOptions(["single_detached"]);
const HEATING_SYSTEMS = choiceOptions(["gas_furnace", "ashp", "gshp"]);
const HOT_WATER = choiceOptions(["gas_tank", "electric_tank", "condensing_tankless", "heat_pump"]);
const ROOF_TYPES = choiceOptions(["pitched_attic", "cathedral", "flat"]);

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
    placeholder: "Optional",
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
    placeholder: "Optional",
    fields: [
      { key: "heatingSystem", label: "Heating system", options: HEATING_SYSTEMS },
      { key: "hrvEfficiency", label: "HRV heat recovery (%)", min: 0, max: 100, step: 1 },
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
      { key: "roofType", label: "Roof type", options: ROOF_TYPES },
      { key: "occupants", label: "Occupants", min: 1, step: 1 },
    ],
  },
];

const EMPTY = Object.fromEntries(
  STEP_CONFIG.flatMap((s) => s.fields.map((f) => [f.key, ""]))
) as Inputs;

// API key to the label the user sees, for error messages
const LABELS: Record<string, string> = Object.fromEntries(
  STEP_CONFIG.flatMap((s) => s.fields.map((f) => [FIELD_MAP[f.key].apiKey, f.label])),
);

const missingMessage = (keys: string[]) => `Still needed: ${keys.map((k) => LABELS[k] ?? k).join(", ")}`;

function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.code === "incomplete_inputs") {
      const d = e.detail as { missing?: string[]; invalid?: { key: string; message: string }[] };
      const parts = [
        ...(d.missing ?? []).map((k) => `${LABELS[k] ?? k} is required`),
        ...(d.invalid ?? []).map((i) => `${LABELS[i.key] ?? i.key}: ${i.message}`),
      ];
      return parts.length ? parts.join(" · ") : e.message;
    }
    return e.message; // README: show `message` to people
  }
  return "Something went wrong. Please try again.";
}

export default function InputsWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const addressId = searchParams.get("address");     // set by the Overview address search
  const addressLabel = searchParams.get("label");
  const projectParam = searchParams.get("project");  // set once a project exists, so Back/refresh keeps it

  const { fields, error: fieldsError } = useInputFields();

  const [step, setStep] = useState(0);
  const [inputs, setInputs] = useState<Inputs>(EMPTY);
  const [sources, setSources] = useState<SourceMap>({});
  const [loadedRows, setLoadedRows] = useState<InputRows>({}); // every row the API already had
  const [ids, setIds] = useState<{ projectId: string; optionId: string } | null>(null);
  const [flags, setFlags] = useState<Flag[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loadedFor = useRef<string | null>(null);

  const current = STEP_CONFIG[step];
  const isLast = step === STEPS.length - 1;
  const ClearIcon = current.clearIcon;

  // Prefill: from a chosen address (new project + property lookup) or from a saved project
  useEffect(() => {
    const key = projectParam ? `p:${projectParam}` : addressId ? `a:${addressId}` : null;
    if (!key || loadedFor.current === key) return;
    loadedFor.current = key;

    (async () => {
      setError(null);
      try {
        let projectId = projectParam;
        let found: Flag[] = [];

        if (!projectId) {
          setBusy("Looking up your house…");
          const project = await api.createProject(addressLabel ?? "Untitled house");
          projectId = project.project_id;
          await api.saveProperty(projectId, Number(addressId));
          found = (await api.fillFromProperty(projectId)).flags;
        } else {
          setBusy("Loading your saved inputs…");
        }

        const optionId = projectId; // the Default option's id = the project id
        const { inputs: rows } = await api.getInputs(optionId);
        const { values, sources: s } = fromApiRows(rows);

        setInputs((prev) => ({ ...prev, ...values }));
        setSources((prev) => ({ ...prev, ...s }));
        setLoadedRows(stripRows(rows));
        setIds({ projectId, optionId });
        setFlags(found.filter((f) => f.severity !== "info")); // README: show warnings

        if (!projectParam) {
          loadedFor.current = `p:${projectId}`;
          router.replace(`/inputs?project=${projectId}`, { scroll: false });
        }
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setBusy(null);
      }
    })();
  }, [projectParam, addressId, addressLabel, router]);

  // Connects a form field to React state
  const bind = (key: Key) => ({
    value: inputs[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = e.target.value;
      setInputs((prev) => ({ ...prev, [key]: value }));
      setSources((prev) => ({ ...prev, [key]: "user" })); // the user typed it
    },
  });

  // Clears only the fields on the current step
  const clearStep = () =>
    setInputs((prev) => {
      const next = { ...prev };
      current.fields.forEach((f) => (next[f.key] = ""));
      return next;
    });

  // README flow: create project (if needed). PATCH inputs to POST run to Results
  async function runEstimate() {
    setError(null);
    setBusy("Running the estimate…");
    try {
      let target = ids;
      if (!target) {
        const project = await api.createProject(addressLabel ?? "Untitled house");
        target = { projectId: project.project_id, optionId: project.options[0].option_id };
        setIds(target);
        loadedFor.current = `p:${target.projectId}`;
        router.replace(`/inputs?project=${target.projectId}`, { scroll: false });
      }

      const saved = await api.saveInputs(target.optionId, buildRows(inputs, sources, loadedRows, fields));
      if (!saved.readiness.ready) {
        setError(missingMessage([...saved.readiness.missing, ...saved.readiness.unconfirmed]));
        setStep(0); // all required fields are on step 1
        return;
      }

      const run = await api.createRun(target.optionId);
      router.push(`/results?run=${run.run_id}&project=${target.projectId}`);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-8">
      <Stepper current={step} onSelect={setStep} />

      {/* Status, errors and property warnings */}
      {(busy || error || fieldsError || flags.length > 0) && (
        <div className="space-y-3" aria-live="polite">
          {busy && <p className="rounded-xl bg-soft-beige px-5 py-3 text-dark-text">{busy}</p>}
          {error && (
            <p role="alert" className="rounded-xl border border-forest-green/40 bg-soft-beige px-5 py-3 text-dark-text">
              {error}
            </p>
          )}
          {fieldsError && (
            <p className="rounded-xl bg-soft-beige px-5 py-3 text-muted-grey">
              Couldn&apos;t load defaults from the API ({fieldsError}). You can still fill in the form.
            </p>
          )}
          {flags.map((f) => (
            <p key={f.code} className="rounded-xl bg-soft-sage/60 px-5 py-3 text-sm text-deep-green">{f.message}</p>
          ))}
        </div>
      )}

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
            const map = FIELD_MAP[key];
            const apiField = fields.get(map.apiKey);
            const hint = placeholder ?? defaultHint(apiField, map.kind) ?? current.placeholder;
            // Dropdowns use the API's options once loaded (the lists above are the fallback)
            const choices = map.kind === "choice" && apiField?.options ? choiceOptions(apiField.options) : options;

            return choices ? (
              <SelectField
                key={key} id={key} label={label} options={choices}
                placeholder={hint} required={required} {...bind(key)}
              />
            ) : (
              <TextField
                key={key} id={key} label={label} type="number" inputMode="decimal"
                placeholder={hint}
                min={min ?? apiField?.minimum ?? undefined}
                max={max ?? apiField?.maximum ?? undefined}
                step={inc} required={required} {...bind(key)}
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
            disabled={!!busy}
            onClick={() => (isLast ? runEstimate() : setStep(step + 1))}
            className="flex items-center gap-2 rounded-full bg-forest-green px-7 py-3 text-white hover:bg-deep-green disabled:opacity-60"
          >
            {isLast ? "Run estimate" : `Next: ${STEPS[step + 1]}`} <ArrowRight className="size-4" />
          </button>
          <button
            type="button"
            disabled={!!busy}
            onClick={runEstimate}
            className="flex items-center gap-1 text-sm text-dark-text hover:underline disabled:opacity-60"
          >
            Run estimate with defaults <ArrowRight className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}