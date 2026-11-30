"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { houseSchema, sampleHouse, emptyHouse, type HouseInputs } from "@/data/houseSchema";

const steps = ["The Basics", "Building & Envelope", "Systems & HVAC", "Roof & Operating"];
const inputStyle = "mt-2 w-full rounded-md border border-[#ede4d7] bg-[#f2ebe1] px-3 py-3 text-sm text-[#332f25] outline-[#687052]";
const labelStyle = "block text-sm font-semibold";
const errorStyle = "mt-1 block text-xs text-red-700";

export default function InputsForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<HouseInputs>({
    resolver: zodResolver(houseSchema),
    defaultValues: sampleHouse,
  });

  // Frontend-only prototype: pressing the last button opens sample results.
  const showResults = () => router.push("/results");

  const clearForm = () => {
    reset(emptyHouse);
    setStep(1);
  };

  return (
    <div>
      {/* Week 4: useState controls which form step is visible. */}
      <div className="mt-9 rounded-xl border border-[#e5dace] bg-[#fcfaf6] p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {steps.map((name, index) => (
            <button
              type="button"
              key={name}
              onClick={step === 1 && index > 0
                ? handleSubmit(() => setStep(index + 1))
                : () => setStep(index + 1)}
              className={"flex items-center gap-2 text-left text-xs sm:text-sm " +
                (step === index + 1 ? "font-bold" : "text-[#716c63]")}
            >
              <span className={"flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs " +
                (step === index + 1
                  ? "border-[#4b5136] bg-[#4b5136] text-white"
                  : "border-[#dfd1c0] bg-[#fcfaf6]")}
              >{index + 1}</span>
              {name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(showResults, () => setStep(1))} className="mt-6">
        <section className="rounded-lg border border-[#e3d8ca] bg-[#fcfaf6] p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e6dcce] pb-6">
            <div>
              <h2 className="text-xl font-bold">Step {step}: {steps[step - 1]}</h2>
              <p className="mt-2 max-w-lg text-xs leading-5 text-[#716c63]">
                {step === 1
                  ? "These six parameters establish your baseline building energy model. Five numbers are required; the building type is fixed."
                  : "Optional details. Leave fields empty if unknown; the calculation engine can apply documented defaults."}
              </p>
            </div>
            <button type="button" onClick={clearForm} className="rounded-md bg-[#f2ebe1] px-4 py-2 text-xs text-[#514b41] hover:bg-[#e8dfd0]">
              ↻ &nbsp; Clear all
            </button>
          </div>

          {step === 1 && (
            <div className="mt-7 grid gap-x-6 gap-y-6 sm:grid-cols-2">
              <label className={labelStyle}>Latitude
                <input type="number" step="any" className={inputStyle} {...register("latitude", { valueAsNumber: true })} />
                {errors.latitude && <span className={errorStyle}>{errors.latitude.message}</span>}
              </label>
              <label className={labelStyle}>Longitude
                <input type="number" step="any" className={inputStyle} {...register("longitude", { valueAsNumber: true })} />
                {errors.longitude && <span className={errorStyle}>{errors.longitude.message}</span>}
              </label>
              <label className={labelStyle}>Heated floor area (m²)
                <input type="number" min="0" step="any" className={inputStyle} {...register("floorArea", { valueAsNumber: true })} />
                {errors.floorArea && <span className={errorStyle}>{errors.floorArea.message}</span>}
              </label>
              <label className={labelStyle}>Floors above grade
                <input type="number" min="1" step="1" className={inputStyle} {...register("floors", { valueAsNumber: true })} />
                {errors.floors && <span className={errorStyle}>{errors.floors.message}</span>}
              </label>
              <label className={labelStyle}>Front orientation (°)
                <input type="number" min="0" max="359" step="any" className={inputStyle} {...register("orientation", { valueAsNumber: true })} />
                {errors.orientation && <span className={errorStyle}>{errors.orientation.message}</span>}
              </label>
              <label className={labelStyle}>Building typology
                <select className={inputStyle} {...register("buildingType")}>
                  <option value="Single-detached">Single-detached</option>
                </select>
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="mt-7 grid gap-x-6 gap-y-6 sm:grid-cols-2">
              <label className={labelStyle}>Storey height (m)
                <input type="number" step="any" placeholder="Optional" className={inputStyle} {...register("storeyHeight")} />
              </label>
              <label className={labelStyle}>Wall insulation (RSI)
                <input type="number" step="any" placeholder="Optional" className={inputStyle} {...register("wallRsi")} />
              </label>
              <label className={labelStyle}>Roof insulation (RSI)
                <input type="number" step="any" placeholder="Optional" className={inputStyle} {...register("roofRsi")} />
              </label>
              <label className={labelStyle}>Window-to-wall ratio (%)
                <input type="number" step="any" placeholder="Optional" className={inputStyle} {...register("windowRatio")} />
              </label>
              <label className={labelStyle}>Air leakage (ACH50)
                <input type="number" step="any" placeholder="Optional" className={inputStyle} {...register("airLeakage")} />
              </label>
              <div className="rounded-md bg-[#f2ebe1] p-4 text-xs leading-5 text-[#716c63]">
                Phase 2 model: single-detached house with a basement. Other building types are not assessed.
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="mt-7 grid gap-x-6 gap-y-6 sm:grid-cols-2">
              <label className={labelStyle}>Heating system
                <select className={inputStyle} {...register("heatingSystem")}>
                  <option value="">Documented default</option>
                  <option>Gas furnace</option>
                  <option>Air-source heat pump</option>
                  <option>Ground-source heat pump</option>
                </select>
              </label>
              <label className={labelStyle}>Ventilation
                <select className={inputStyle} {...register("ventilation")}>
                  <option value="">Documented default</option><option>HRV</option><option>ERV</option><option>Exhaust only</option>
                </select>
              </label>
              <label className={labelStyle}>Heating setpoint (°C)
                <input type="number" step="any" placeholder="Optional" className={inputStyle} {...register("heatingSetpoint")} />
              </label>
              <label className={labelStyle}>Hot-water system
                <select className={inputStyle} {...register("waterHeater")}>
                  <option value="">Documented default</option><option>Electric</option><option>Gas</option><option>Heat-pump water heater</option>
                </select>
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="mt-7 grid gap-x-6 gap-y-6 sm:grid-cols-2">
              <label className={labelStyle}>Solar PV size (kWp)
                <input type="number" step="any" placeholder="Optional" className={inputStyle} {...register("solarPv")} />
              </label>
              <label className={labelStyle}>Roof pitch (°)
                <input type="number" step="any" placeholder="Optional" className={inputStyle} {...register("roofPitch")} />
              </label>
              <label className={labelStyle}>Roof facing
                <select className={inputStyle} {...register("roofFacing")}>
                  <option value="">Documented default</option><option>North</option><option>South</option><option>East</option><option>West</option>
                </select>
              </label>
              <label className={labelStyle}>Occupants
                <input type="number" min="0" step="1" placeholder="Optional" className={inputStyle} {...register("occupants")} />
              </label>
            </div>
          )}
        </section>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="rounded-md bg-[#fcfaf6] px-5 py-3 text-sm text-[#786f64] disabled:opacity-40"
          >‹ &nbsp; Back</button>
          {step < 4 ? (
            <button
              type="button"
              onClick={step === 1 ? handleSubmit(() => setStep(2)) : () => setStep(step + 1)}
              className="rounded-md bg-[#4b5136] px-6 py-3 text-sm font-semibold text-white hover:bg-[#373d28]"
            >Next: {steps[step]} &nbsp; ›</button>
          ) : (
            <button type="submit" className="rounded-md bg-[#4b5136] px-6 py-3 text-sm font-semibold text-white hover:bg-[#373d28]">
              Preview results &nbsp; ›
            </button>
          )}
        </div>
        <p className="mt-4 text-right text-xs text-[#746c5f]">
          <button type="button" onClick={handleSubmit(showResults, () => setStep(1))} className="underline-offset-4 hover:underline">
            Run estimate with defaults &nbsp; →
          </button>
        </p>
        <p className="mt-4 text-right text-xs text-[#837d71]">Frontend demo only — Results are sample values, not calculated from this form.</p>
      </form>
    </div>
  );
}
