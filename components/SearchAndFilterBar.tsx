"use client";

import type { BookStatus } from "@/lib/types";

type FilterValue = BookStatus | "all";

interface SearchAndFilterBarProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  filter: FilterValue;
  onFilterChange: (value: FilterValue) => void;
}

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "to_read", label: "To Read" },
  { value: "in_progress", label: "In Progress" },
  { value: "finished", label: "Finished" },
];

export default function SearchAndFilterBar({
  searchInput,
  onSearchChange,
  filter,
  onFilterChange,
}: SearchAndFilterBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-xs">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title or author…"
          className="field-input pl-9"
        />
      </div>

      <div className="flex gap-1 rounded-lg border border-border p-1 w-fit">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => onFilterChange(f.value)}
            className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
              filter === f.value
                ? "bg-brand-600 text-white"
                : "text-ink-muted hover:bg-ink/5 hover:text-ink"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
