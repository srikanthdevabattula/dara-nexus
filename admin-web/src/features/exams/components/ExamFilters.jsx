import { ListFilter, RotateCcw } from "lucide-react";
import Button from "../../../components/ui/Button";

// Available exam status filters
const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "RELEASED", label: "Released" },
  { value: "CANCELLED", label: "Cancelled" },
];

// Shared input styling
const inputClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50";

const ExamFilters = ({
  filters = {},
  colleges = [],
  onFilterChange,
  onReset,
  collegesLoading = false,
  disabled = false,
}) => {
  // Check whether any filter is selected
  const hasActiveFilters = Boolean(
    filters.status ||
    filters.collegeId ||
    filters.examDate
  );

  return (
    <div className="rounded-xl border border-border bg-white p-5">

      {/* Filter header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ListFilter
            size={20}
            className="text-primary"
            aria-hidden="true"
          />

          <h2 className="font-semibold text-text-primary">
            Filters
          </h2>
        </div>

        {/* Reset all filters */}
        <Button
          variant="outline"
          onClick={onReset}
          disabled={disabled || !hasActiveFilters}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Reset Filters
        </Button>
      </div>

      {/* Filter fields */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        {/* Exam status filter */}
        <div>
          <label
            htmlFor="exam-status-filter"
            className="mb-2 block text-sm font-medium text-text-secondary"
          >
            Status
          </label>

          <select
            id="exam-status-filter"
            value={filters.status ?? ""}
            onChange={(event) =>
              onFilterChange("status", event.target.value)
            }
            disabled={disabled}
            className={inputClass}
          >
            {STATUS_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* College filter */}
        <div>
          <label
            htmlFor="exam-college-filter"
            className="mb-2 block text-sm font-medium text-text-secondary"
          >
            College
          </label>

          <select
            id="exam-college-filter"
            value={filters.collegeId ?? ""}
            onChange={(event) =>
              onFilterChange("collegeId", event.target.value)
            }
            disabled={disabled || collegesLoading}
            className={inputClass}
          >
            <option value="">
              {collegesLoading
                ? "Loading colleges..."
                : "All Colleges"}
            </option>

            {colleges.map((college) => (
              <option
                key={college.id}
                value={college.id}
              >
                {college.collegeName} ({college.collegeCode})
              </option>
            ))}
          </select>
        </div>

        {/* Exam date filter */}
        <div>
          <label
            htmlFor="exam-date-filter"
            className="mb-2 block text-sm font-medium text-text-secondary"
          >
            Exam Date
          </label>

          <input
            id="exam-date-filter"
            type="date"
            value={filters.examDate ?? ""}
            onChange={(event) =>
              onFilterChange("examDate", event.target.value)
            }
            disabled={disabled}
            className={inputClass}
          />
        </div>

      </div>
    </div>
  );
};

export default ExamFilters;