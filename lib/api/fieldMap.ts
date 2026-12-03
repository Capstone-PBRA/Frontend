// Maps the wizard's form fields to the PBRA API's input keys and converts values both ways.

import type { InputField, InputRows, InputValue, Source } from "./types";

export type FormValues = {
  // Step 1: The Basics (required)
  latitude: string; longitude: string; floorArea: string;
  floors: string; orientation: string; typology: string;
  // Step 2: Building & Envelope
  storeyHeight: string; wallRsi: string; roofRsi: string; windowToWall: string; airLeakage: string;
  // Step 3: Systems & HVAC
  heatingSystem: string; hrvEfficiency: string; heatingSetpoint: string; hotWater: string;
  // Step 4: Roof & Operating
  pvSize: string; roofPitch: string; roofType: string; occupants: string;
};
export type FormKey = keyof FormValues;
export type SourceMap = Partial<Record<FormKey, Source>>;
export type Kind = "number" | "integer" | "choice" | "compass" | "insulation" | "percent";

// Compass to degrees and vice versa, clockwise from north (180 = south)
const COMPASS = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];
const compassToDeg = (c: string) => {
  const i = COMPASS.indexOf(c.toLowerCase());
  return i < 0 ? null : i * 45;
};
export const degToCompass = (d: number) => COMPASS[Math.round((((d % 360) + 360) % 360) / 45) % 8];

// Friendly labels for the API's choice values
const CHOICE_LABELS: Record<string, string> = {
  single_detached: "Single detached",
  gas_furnace: "Gas furnace",
  ashp: "Air-source heat pump",
  gshp: "Ground-source heat pump",
  gas_tank: "Gas tank",
  electric_tank: "Electric tank",
  condensing_tankless: "Condensing tankless",
  heat_pump: "Heat pump water heater",
  pitched_attic: "Pitched roof with attic",
  cathedral: "Cathedral ceiling",
  flat: "Flat roof",
};
export const humanize = (s: string) =>
  CHOICE_LABELS[s] ?? s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
export const choiceOptions = (values: string[]) => values.map((v) => ({ value: v, label: humanize(v) }));

// Roof insulation goes to a different key depending on the roof type
const ROOF_RSI_ATTIC = "envelope.rsi_attic_ceiling";         // pitched_attic (the API's default)
const ROOF_RSI_FLAT = "envelope.rsi_cathedral_or_flat_roof"; // cathedral or flat
const roofRsiKey = (roofType: string) =>
  roofType === "cathedral" || roofType === "flat" ? ROOF_RSI_FLAT : ROOF_RSI_ATTIC;

// All keys confirmed in GET /v1/input-fields
export const FIELD_MAP: Record<FormKey, { apiKey: string; kind: Kind }> = {
  latitude:        { apiKey: "location.latitude", kind: "number" },
  longitude:       { apiKey: "location.longitude", kind: "number" },
  floorArea:       { apiKey: "building.floor_area_m2", kind: "number" },
  floors:          { apiKey: "building.floors", kind: "integer" },
  orientation:     { apiKey: "building.orientation_deg", kind: "compass" },
  typology:        { apiKey: "building.building_type", kind: "choice" },

  storeyHeight:    { apiKey: "building.storey_height", kind: "number" },
  wallRsi:         { apiKey: "envelope.rsi_above_grade_wall", kind: "insulation" },
  roofRsi:         { apiKey: ROOF_RSI_ATTIC, kind: "insulation" },               // switched by roof type in buildRows
  windowToWall:    { apiKey: "building.window_to_wall_ratio", kind: "percent" },  // API wants a fraction 0–1
  airLeakage:      { apiKey: "envelope.ach50", kind: "number" },

  heatingSystem:   { apiKey: "systems.heating_system", kind: "choice" },
  hrvEfficiency:   { apiKey: "envelope.hrv_recovery_efficiency", kind: "percent" }, // API wants a fraction 0–1
  heatingSetpoint: { apiKey: "operating.indoor_setpoint", kind: "number" },
  hotWater:        { apiKey: "systems.dhw_heater", kind: "choice" },

  pvSize:          { apiKey: "roof.pv_size_kwp", kind: "number" },
  roofPitch:       { apiKey: "roof.roof_pitch", kind: "number" },
  roofType:        { apiKey: "roof.roof_type", kind: "choice" },
  occupants:       { apiKey: "operating.occupants", kind: "integer" },
};

const entries = Object.entries(FIELD_MAP) as [FormKey, { apiKey: string; kind: Kind }][];

function toApiValue(raw: string, kind: Kind): InputValue {
  const n = Number(raw);
  switch (kind) {
    case "choice": return raw;
    case "compass": return compassToDeg(raw);
    case "integer": return Number.isFinite(n) ? Math.round(n) : null;
    case "insulation": return Number.isFinite(n) ? { rsi: n } : null;
    case "percent": return Number.isFinite(n) ? n / 100 : null;
    default: return Number.isFinite(n) ? n : null;
  }
}

// Keep only what PATCH accepts (value, unit, source) and removes stripRows
export function stripRows(rows: InputRows): InputRows {
  return Object.fromEntries(
    Object.entries(rows).map(([k, r]) => [
      k,
      { value: r.value, ...(r.unit ? { unit: r.unit } : {}), source: r.source ?? "user" },
    ]),
  );
}

// Builds the full PATCH body to produce the complete set of input rows to be sent in the request
export function buildRows(
  values: FormValues,
  sources: SourceMap,
  loaded: InputRows,
  fields: Map<string, InputField>,
): InputRows {
  const rows: InputRows = { ...loaded };
  const roofKey = roofRsiKey(values.roofType);

  for (const [formKey, map] of entries) {
    let apiKey = map.apiKey;
    if (formKey === "roofRsi") {
      apiKey = roofKey;
      delete rows[roofKey === ROOF_RSI_ATTIC ? ROOF_RSI_FLAT : ROOF_RSI_ATTIC]; 
    }

    const raw = values[formKey].trim();
    if (raw === "") { delete rows[apiKey]; continue; }          // if empty, use documented default
    if (sources[formKey] !== "user" && rows[apiKey]) continue;    // untouched retrieved value, send back exactly
    if (fields.size > 0 && !fields.has(apiKey)) {
      console.warn(`[pbra] "${apiKey}" isn't in /v1/input-fields; fix FIELD_MAP`);
      continue;
    }
    const value = toApiValue(raw, map.kind);
    if (value === null) { delete rows[apiKey]; continue; }
    rows[apiKey] = { value, source: "user" };
  }
  return rows;
}

// API rows to form text (prefill from a property or a saved project)
export function fromApiRows(rows: InputRows): { values: Partial<FormValues>; sources: SourceMap } {
  const values: Partial<FormValues> = {};
  const sources: SourceMap = {};

  for (const [formKey, { apiKey, kind }] of entries) {
    const row = formKey === "roofRsi" ? rows[ROOF_RSI_ATTIC] ?? rows[ROOF_RSI_FLAT] : rows[apiKey];
    if (!row || row.value == null) continue;

    const v = row.value;
    let text: string | null = null;
    if (kind === "compass" && typeof v === "number") text = degToCompass(v);
    else if (kind === "percent" && typeof v === "number") text = String(Math.round(v * 1000) / 10);
    else if (kind === "insulation" && typeof v === "object") {
      text = "rsi" in v ? String(v.rsi) : String(Math.round(v.r * 0.1761 * 100) / 100);
    } else if (typeof v === "number" || typeof v === "string") text = String(v);
    if (text === null) continue;

    values[formKey] = text;
    sources[formKey] = row.source ?? "user";
  }
  return { values, sources };
}

// "Default: …" hint for an empty box (README: show `default` as the hint)
export function defaultHint(field: InputField | undefined, kind: Kind): string | undefined {
  const d = field?.default;
  if (d == null) return undefined;
  if (kind === "compass" && typeof d === "number") return `Default: ${degToCompass(d).toUpperCase()}`;
  if (kind === "percent" && typeof d === "number") return `Default: ${Math.round(d * 100)}`;
  if (kind === "choice" && typeof d === "string") return `Default: ${humanize(d)}`;
  if (typeof d === "object" && "rsi" in d) return `Default: RSI ${(d as { rsi: number }).rsi}`;
  return `Default: ${String(d)}`;
}