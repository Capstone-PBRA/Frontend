// Address search bar: suggests Calgary addresses from the PBRA API and opens the Inputs page for the chosen one

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { api } from "@/lib/api/client";
import type { AddressResult } from "@/lib/api/types";

const AddressSearch = () => {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AddressResult[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "empty" | "error">("idle");

  const onChange = (value: string) => {
    setQuery(value);
    if (value.trim().length < 3) {
      // The API needs at least 3 characters
      setResults([]);
      setStatus("idle");
    }
  };

  // Search 250 ms after the user stops typing; cancel older searches
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setStatus("loading");
      api.searchAddresses(q, 8, controller.signal)
        .then(({ results }) => {
          setResults(results);
          setStatus(results.length ? "idle" : "empty");
        })
        .catch(() => {
          if (!controller.signal.aborted) setStatus("error");
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const choose = (r: AddressResult) =>
    router.push(`/inputs?address=${r.address_id}&label=${encodeURIComponent(r.address)}`);

  const open = query.trim().length >= 3 && (results.length > 0 || status !== "idle");

  return (
    <div className="relative mt-2 w-full max-w-2xl">
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-dark-text" />
      <input
        type="text"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search for your address..."
        aria-label="Search for your address"
        role="combobox"
        aria-expanded={open}
        aria-controls="address-results"
        aria-autocomplete="list"
        className="w-full rounded-full border border-muted-grey/40 bg-surface py-3 pl-12 pr-12 text-base text-dark-text placeholder:text-muted-grey outline-none focus:border-forest-green focus:ring-2 focus:ring-forest-green/20"
      />
      {query && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-grey hover:bg-soft-beige hover:text-dark-text"
        >
          <X className="size-4" />
        </button>
      )}

      {open && (
        <ul
          id="address-results"
          role="listbox"
          className="absolute z-10 mt-2 w-full overflow-hidden rounded-2xl border border-sand bg-surface text-left shadow-lg"
        >
          {results.map((r) => (
            <li key={r.address_id} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => choose(r)}
                className="w-full px-5 py-3 text-left text-dark-text hover:bg-soft-beige"
              >
                {r.address}
              </button>
            </li>
          ))}
          {status === "loading" && <li role="presentation" className="px-5 py-3 text-muted-grey">Searching…</li>}
          {status === "empty" && (
            <li role="presentation" className="px-5 py-3 text-muted-grey">No match. Only Thorncliffe and Huntington Hills are loaded so far.</li>
          )}
          {status === "error" && <li role="presentation" className="px-5 py-3 text-muted-grey">Couldn&apos;t reach the address search.</li>}
        </ul>
      )}
    </div>
  );
};
export default AddressSearch;