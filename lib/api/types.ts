// Shapes of the PBRA API's requests and responses (from endpoints.md)

export type Source = "user" | "retrieved" | "document";
export type InputValue = number | string | boolean | { rsi: number } | { r: number } | null;
export type InputRow = { value: InputValue; unit?: string; source?: Source; source_ref?: string };
export type InputRows = Record<string, InputRow>;

export type InputField = {
  key: string;
  section: string;
  name: string;
  required: boolean;
  kind: "number" | "integer" | "boolean" | "choice" | "insulation" | "object";
  unit: string | null;
  options: string[] | null;
  minimum: number | null;
  maximum: number | null;
  default: unknown;
  default_source: string | null;
  provisional: boolean;
};

export type Flag = { code: string; severity: "blocking" | "warning" | "info"; message: string };
export type Readiness = { ready: boolean; missing: string[]; unconfirmed: string[] };

// Backend sends to frontend
export type InputsResponse = {
  option_id: string;
  saved: boolean;
  inputs: InputRows;
  readiness: Readiness;
  warnings: { code: string; message?: string }[];
};

export type ProjectOption = { option_id: string; project_id: string; name: string; is_default: boolean; created_at: string };
export type Project = { project_id: string; name: string; created_at: string; options: ProjectOption[] };

export type AddressResult = { address_id: number; address: string; latitude: number; longitude: number };
export type FromPropertyResponse = { applied: string[]; kept: string[]; flags: Flag[] };

export type StatusLabel = "Net zero" | "Within model uncertainty" | "Not net zero";

export type Run = {
  run_id: string;
  project_id: string;
  parent_run_id: string | null;
  created_at: string;
  status_label: StatusLabel;
  basis: { hdd18: number; station_name: string; station_distance_km: number };
  outputs: {
    "2.1": { total_kwh: number; by_component_kwh: Record<string, number>; h_total_w_per_k: number; solar_gain_offset_kwh: number };
    "2.3": { demand_kwh: number; demand_intensity_kwh_per_m2: number; loss_kwh: number; solar_gain_kwh: number; solar_utilization: number };
    "3.6": { electricity_kwh: number; gas_kwh: number; combined_kwh: number; combined_gj: number; gas_gj: number };
    "4.4": { total_kwh: number; pv_kwh: number; pv_kwp: number; [k: string]: unknown };
    "5.1": {
      all_energy: { generation_kwh: number; consumption_kwh: number; net_all_kwh: number; status_label: StatusLabel };
      electricity_only: { pv_kwh: number; electricity_kwh: number; net_elec_kwh: number; status_label: StatusLabel };
      uncertainty_band: number;
    };
    "5.3": { system: string; fuel: string; efficiency: number; energy_kwh: number; energy_gj: number; selected: boolean }[];
  };
};

export type Recommendation = {
  rank: number;
  id: string;
  title: string;
  reason: string;
  trade_off: string;
  delta_all_kwh: number;
  status_label: StatusLabel;
};

export type RecommendationsResponse = {
  run_id: string;
  recommendations: Recommendation[];
  provisional: boolean;
  provisional_reason?: string;
};

export type ApiErrorBody = { code: string; message: string; detail: unknown };