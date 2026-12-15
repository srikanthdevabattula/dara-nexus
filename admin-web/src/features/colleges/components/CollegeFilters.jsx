import { Search, RotateCcw, X } from "lucide-react";

import Button from "../../../components/ui/Button";

// Reusable college search and filter component
const CollegeFilters = ({
  search = "",
  status = "all",
  onSearchChange,
  onStatusChange,
  onReset,
  disabled = false,
}) => {
  // Check whether any filter is applied
  const hasFilters =
    search.length > 0 || status !== "all";

  return (
    <div
      className="flex flex-col gap-3 border-b
                 border-border p-5 sm:flex-row
                 sm:items-center"
    >

      {/* Search input */}
      <div className="relative min-w-0 flex-1">

        <Search
          size={18}
          className="pointer-events-none absolute
                     left-3 top-1/2 -translate-y-1/2
                     text-text-secondary"
          aria-hidden="true"
        />

        <input
          type="search"
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          placeholder="Search by name, code or email..."
          aria-label="Search colleges"
          disabled={disabled}
          className="h-11 w-full rounded-lg border
                     border-border bg-white pl-10 pr-10
                     text-sm text-text-primary
                     outline-none transition-colors
                     focus:border-primary
                     focus:ring-2 focus:ring-primary/10
                     disabled:cursor-not-allowed
                     disabled:opacity-60
                     [&::-webkit-search-cancel-button]:hidden"
        />

        {/* Clear search input */}
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            disabled={disabled}
            aria-label="Clear search"
            className="absolute right-3 top-1/2
                       -translate-y-1/2 rounded
                       p-1 text-text-secondary
                       hover:text-text-primary
                       focus-visible:outline-2
                       focus-visible:outline-primary
                       disabled:opacity-50"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}

      </div>

      {/* College status filter */}
      <div className="w-full sm:w-44">

        <select
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value)
          }
          aria-label="Filter colleges by status"
          disabled={disabled}
          className="h-11 w-full rounded-lg border
                     border-border bg-white px-3
                     text-sm text-text-primary
                     outline-none transition-colors
                     focus:border-primary
                     focus:ring-2 focus:ring-primary/10
                     disabled:cursor-not-allowed
                     disabled:opacity-60"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

      </div>

      {/* Reset all filters */}
      <Button
        variant="outline"
        onClick={onReset}
        disabled={disabled || !hasFilters}
        className="h-11 shrink-0"
      >
        <RotateCcw size={16} aria-hidden="true" />
        Reset
      </Button>

    </div>
  );
};

export default CollegeFilters;