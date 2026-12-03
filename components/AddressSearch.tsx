// Creates the Address Search Bar

"use client";
import { useState } from "react";
import { Search, X } from "lucide-react";

const AddressSearch = () => {
  const [query, setQuery] = useState("");

  return (
    <div className="relative mt-2 w-full max-w-2xl">
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-dark-text" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for your address..."
        aria-label="Search for your address"
        className="w-full rounded-full border border-muted-grey/40 bg-surface py-3 pl-12 pr-12 text-base text-dark-text placeholder:text-muted-grey outline-none focus:border-forest-green focus:ring-2 focus:ring-forest-green/20"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-grey hover:bg-soft-beige hover:text-dark-text"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
};
export default AddressSearch;