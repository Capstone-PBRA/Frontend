// Centralized functions for communicating with the API

import type {
  AddressResult, ApiErrorBody, FromPropertyResponse, InputField, InputRows,
  InputsResponse, Project, RecommendationsResponse, Run,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_PBRA_API_URL;

// Every API error has the same body: switch on `code`, show `message` to people
export class ApiError extends Error {
  status: number;
  code: string;
  detail: unknown;

  constructor(status: number, code: string, message: string, detail: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.detail = detail;
  }
}

// Sends an HTTP request to the API and returns the response data
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!BASE) throw new ApiError(0, "config", "NEXT_PUBLIC_PBRA_API_URL isn't set in .env.local", null);

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      // Only send a JSON header when there's a body
      headers: init.body ? { "Content-Type": "application/json", ...init.headers } : init.headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "network", "Can't reach the energy API. Check your connection and try again.", null);
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, body?.code ?? "unknown", body?.message ?? `Request failed (${res.status})`, body?.detail ?? null);
  }
  return res.json() as Promise<T>;
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  // Form fields: every input the engine takes
  inputFields: () => request<{ fields: InputField[] }>("/v1/input-fields"),

  // Projects (each starts with a Default option whose id = the project id)
  createProject: (name: string) =>
    request<Project>("/v1/projects", { method: "POST", body: json({ name }) }),

  // Property lookup (AbortSignal prevents multiple calls when typing)
  searchAddresses: (q: string, limit = 8, signal?: AbortSignal) =>
    request<{ query: string; results: AddressResult[] }>(
      `/v1/properties/search?q=${encodeURIComponent(q)}&limit=${limit}`,
      { signal },
    ),
  saveProperty: (projectId: string, addressId: number) =>
    request<unknown>(`/v1/projects/${projectId}/property`, { method: "PUT", body: json({ address_id: addressId }) }),
  fillFromProperty: (optionId: string) =>
    request<FromPropertyResponse>(`/v1/options/${optionId}/inputs/from-property`, { method: "POST" }),

  // Retrieves the saved inputs for a project option and updates those inputs
  getInputs: (optionId: string) => request<InputsResponse>(`/v1/options/${optionId}/inputs`),
  saveInputs: (optionId: string, inputs: InputRows) =>
    request<InputsResponse>(`/v1/options/${optionId}/inputs`, { method: "PATCH", body: json({ inputs }) }),

  // Runs
  createRun: (optionId: string) => request<Run>(`/v1/options/${optionId}/runs`, { method: "POST" }),
  getRun: (runId: string) => request<Run>(`/v1/runs/${runId}`),
  recommendations: (runId: string) => request<RecommendationsResponse>(`/v1/runs/${runId}/recommendations`),
};