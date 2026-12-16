import { useState, useMemo, useRef, useEffect } from "react";

import {
  GraduationCap,
  Search,
  SearchX,
  LoaderCircle,
  AlertCircle,
  Info,
} from "lucide-react";

import Button from "../../../components/ui/Button";

const CollegeSelector = ({
  colleges = [],
  selectedIds = [],
  onChange,
  loading = false,
  disabled = false,
  error = null,
  collegesError = null,
  onRetry,
}) => {
  // Search input state
  const [search, setSearch] = useState("");

  // Select All checkbox reference
  const selectAllRef = useRef(null);

  // Only active colleges are eligible for exams
  const activeColleges = useMemo(() => {
    return colleges.filter(
      (college) => college.active === true
    );
  }, [colleges]);

  // Normalize selected college IDs
  const selectedIdSet = useMemo(() => {
    return new Set(selectedIds.map(Number));
  }, [selectedIds]);

  // Search colleges by name, code or city
  const filteredColleges = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return activeColleges;

    return activeColleges.filter((college) => {
      return [
        college.collegeName,
        college.collegeCode,
        college.city,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword)
      );
    });
  }, [activeColleges, search]);

  // Count selected active colleges
  const selectedCount = activeColleges.filter(
    (college) => selectedIdSet.has(Number(college.id))
  ).length;

  // Check for previously assigned colleges that
  // are no longer available or active
  const unavailableIds = useMemo(() => {
    if (loading || collegesError) return [];

    const activeIds = new Set(
      activeColleges.map((college) => Number(college.id))
    );

    return [...selectedIdSet].filter(
      (id) => !activeIds.has(id)
    );
  }, [
    activeColleges,
    selectedIdSet,
    loading,
    collegesError,
  ]);

  // Select All checkbox state
  const allSelected =
    activeColleges.length > 0 &&
    selectedCount === activeColleges.length;

  const partiallySelected =
    selectedCount > 0 && !allSelected;

  const isDisabled =
    disabled || loading || Boolean(collegesError);

  // Display indeterminate checkbox state
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        partiallySelected;
    }
  }, [partiallySelected]);

  // Select or deselect an individual college
  const handleToggleCollege = (collegeId) => {
    if (isDisabled) return;

    const id = Number(collegeId);

    const nextIds = new Set(selectedIdSet);

    if (nextIds.has(id)) {
      nextIds.delete(id);
    } else {
      nextIds.add(id);
    }

    onChange([...nextIds]);
  };

  // Select or deselect all active colleges
  const handleSelectAll = () => {
    if (isDisabled) return;

    if (allSelected) {
      onChange([]);
    } else {
      onChange(
        activeColleges.map((college) =>
          Number(college.id)
        )
      );
    }
  };

  // Clear all selections
  const handleClearAll = () => {
    if (isDisabled) return;

    onChange([]);
  };

  // Remove unavailable colleges from existing selections
  const handleRemoveUnavailable = () => {
    if (isDisabled) return;

    const unavailableSet = new Set(unavailableIds);

    onChange(
      [...selectedIdSet].filter(
        (id) => !unavailableSet.has(id)
      )
    );
  };

  return (
    <section className="space-y-4">

      {/* Section heading */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GraduationCap
            size={20}
            className="text-primary"
            aria-hidden="true"
          />

          <h3 className="font-semibold text-text-primary">
            Eligible Colleges
            <span className="ml-1 text-red-500">*</span>
          </h3>
        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-primary">
          {selectedIdSet.size} selected
        </span>
      </div>

      <p className="text-sm text-text-secondary">
        Select the colleges authorized to download
        this question paper.
      </p>

      {/* Search and Clear All */}
      <div className="flex flex-col gap-3 sm:flex-row">

        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search college name, code or city..."
            aria-label="Search eligible colleges"
            disabled={isDisabled}
            className="w-full rounded-lg border border-border bg-white py-2.5 pl-10 pr-3 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleClearAll}
          disabled={
            isDisabled || selectedIdSet.size === 0
          }
        >
          Clear All
        </Button>
      </div>

      {/* College list container */}
      <div
        className={`overflow-hidden rounded-xl border ${
          error ? "border-red-400" : "border-border"
        }`}
      >

        {/* Loading state */}
        {loading ? (
          <div
            role="status"
            className="flex min-h-40 flex-col items-center justify-center gap-3 p-5"
          >
            <LoaderCircle
              size={28}
              className="animate-spin text-primary"
              aria-hidden="true"
            />

            <p className="text-sm text-text-secondary">
              Loading colleges...
            </p>
          </div>

        /* API error state */
        ) : collegesError ? (
          <div
            role="alert"
            className="flex min-h-40 flex-col items-center justify-center gap-3 p-5 text-center"
          >
            <AlertCircle
              size={28}
              className="text-red-600"
              aria-hidden="true"
            />

            <p className="text-sm text-red-600">
              {collegesError}
            </p>

            {onRetry && (
              <Button
                type="button"
                variant="outline"
                onClick={onRetry}
                disabled={disabled}
              >
                Try Again
              </Button>
            )}
          </div>

        /* No active colleges */
        ) : activeColleges.length === 0 ? (
          <div className="flex min-h-40 flex-col items-center justify-center gap-3 p-5 text-center">
            <GraduationCap
              size={32}
              className="text-text-secondary"
              aria-hidden="true"
            />

            <p className="text-sm font-medium">
              No active colleges available
            </p>

            <p className="text-xs text-text-secondary">
              Register or activate a college before
              assigning an exam.
            </p>
          </div>
        ) : (
          <>

            {/* Select All */}
            <label className="flex cursor-pointer items-center gap-3 border-b border-border bg-slate-50 px-4 py-3">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allSelected}
                onChange={handleSelectAll}
                disabled={isDisabled}
                className="h-4 w-4 shrink-0 accent-primary"
              />

              <span className="text-sm font-semibold text-text-primary">
                Select All Active Colleges
                ({activeColleges.length})
              </span>
            </label>

            {/* Scrollable college list */}
            <div className="max-h-64 overflow-y-auto">

              {filteredColleges.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 p-8">
                  <SearchX
                    size={28}
                    className="text-text-secondary"
                    aria-hidden="true"
                  />

                  <p className="text-sm text-text-secondary">
                    No matching colleges found.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filteredColleges.map((college) => {
                    const isSelected = selectedIdSet.has(
                      Number(college.id)
                    );

                    return (
                      <label
                        key={college.id}
                        className={`flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors ${
                          isSelected
                            ? "bg-blue-50"
                            : "hover:bg-slate-50"
                        } ${
                          isDisabled
                            ? "cursor-not-allowed opacity-60"
                            : ""
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            handleToggleCollege(college.id)
                          }
                          disabled={isDisabled}
                          className="mt-1 h-4 w-4 shrink-0 accent-primary"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-medium text-text-primary">
                            {college.collegeName}
                          </p>

                          <p className="mt-1 text-xs text-text-secondary">
                            {college.collegeCode}

                            {college.city &&
                              ` · ${college.city}`}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

            </div>
          </>
        )}
      </div>

      {/* Selected college summary */}
      {!loading && !collegesError && (
        <div className="flex flex-wrap justify-between gap-2 text-xs text-text-secondary">
          <span>
            {selectedCount} of {activeColleges.length}
            {" "}eligible colleges selected
          </span>

          <span>
            {colleges.length - activeColleges.length}
            {" "}inactive colleges excluded
          </span>
        </div>
      )}

      {/* Previously assigned inactive or missing colleges */}
      {unavailableIds.length > 0 && (
        <div
          role="alert"
          className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-3"
        >
          <p className="text-sm text-amber-800">
            {unavailableIds.length} previously selected
            college(s) are inactive or unavailable.
            Remove them before submitting.
          </p>

          <Button
            type="button"
            variant="outline"
            onClick={handleRemoveUnavailable}
            disabled={isDisabled}
          >
            Remove Unavailable Colleges
          </Button>
        </div>
      )}

      {/* Form validation error */}
      {error && (
        <p
          role="alert"
          className="flex items-center gap-2 text-sm text-red-600"
        >
          <AlertCircle
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          {error}
        </p>
      )}

      {/* Access information */}
      <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-3">
        <Info
          size={18}
          className="shrink-0 text-blue-600"
          aria-hidden="true"
        />

        <p className="text-xs leading-relaxed text-blue-800">
          Only assigned colleges will be eligible to
          download this question paper during the
          configured download window.
        </p>
      </div>

    </section>
  );
};

export default CollegeSelector;