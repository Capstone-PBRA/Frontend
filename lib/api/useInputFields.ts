// Fetches the API's form field definitions, stores them in a Map, and handles errors

"use client";

import { useEffect, useState } from "react";
import { api } from "./client";
import type { InputField } from "./types";

export function useInputFields() {
  const [fields, setFields] = useState<Map<string, InputField>>(new Map());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.inputFields()
      .then(({ fields }) => {
        if (!cancelled) setFields(new Map(fields.map((f) => [f.key, f]))); // take the fields returned by the API, organize them into a Map using each field's API key, and save that Map in React state
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Couldn't load the form fields");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { fields, error };
}