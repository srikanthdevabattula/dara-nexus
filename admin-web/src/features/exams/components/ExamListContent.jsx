import {
  FileText,
  AlertCircle,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import Button from "../../../components/ui/Button";
import Pagination from "../../../components/ui/Pagination";

import ExamFilters from "./ExamFilters";
import ExamTable from "./ExamTable";

const ExamListContent = ({
  // Exam and college data
  exams = [],
  colleges = [],

  // Loading and error states
  loading = false,
  collegesLoading = false,
  error = null,
  disabled = false,

  // Filters
  filters = {},
  hasActiveFilters = false,
  onFilterChange,
  onResetFilters,

  // Pagination
  currentPage = 1,
  pageSize = 10,
  totalItems = 0,
  onPageChange,
  onPageSizeChange,

  // Exam operations
  onView,
  onEdit,
  onCancel,
  onCreateExam,
  onRetry,
}) => {
  return (
    <div className="space-y-5">

      {/* Exam filters */}
      <ExamFilters
        filters={filters}
        colleges={colleges}
        collegesLoading={collegesLoading}
        onFilterChange={onFilterChange}
        onReset={onResetFilters}
        disabled={disabled}
      />

      {/* Loading state */}
      {loading ? (
        <div
          role="status"
          className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-border bg-white p-6"
        >
          <LoaderCircle
            size={32}
            className="animate-spin text-primary"
            aria-hidden="true"
          />

          <p className="text-sm text-text-secondary">
            Loading exams...
          </p>
        </div>

      /* Error state */
      ) : error ? (
        <div
          role="alert"
          className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-white p-6 text-center"
        >
          <div className="mb-4 rounded-full bg-red-50 p-4">
            <AlertCircle
              size={28}
              className="text-red-600"
              aria-hidden="true"
            />
          </div>

          <h3 className="font-semibold text-text-primary">
            Unable to load exams
          </h3>

          <p className="mt-2 max-w-md text-sm text-text-secondary">
            {error}
          </p>

          <Button
            variant="outline"
            onClick={onRetry}
            disabled={disabled}
            className="mt-5"
          >
            <RefreshCw size={16} aria-hidden="true" />
            Try Again
          </Button>
        </div>

      /* Empty state */
      ) : exams.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-white p-6 text-center">

          <div className="mb-4 rounded-full bg-slate-100 p-4">
            <FileText
              size={32}
              className="text-text-secondary"
              aria-hidden="true"
            />
          </div>

          <h3 className="font-semibold text-text-primary">
            {hasActiveFilters
              ? "No matching exams"
              : totalItems > 0
                ? "No exams on this page"
                : "No exams found"}
          </h3>

          <p className="mt-2 max-w-md text-sm text-text-secondary">
            {hasActiveFilters
              ? "Try changing or resetting your filters."
              : totalItems > 0
                ? "Return to the first page to view exams."
                : "Create your first exam and upload its question paper to get started."}
          </p>

          <div className="mt-5">
            {hasActiveFilters ? (
              <Button
                variant="outline"
                onClick={onResetFilters}
                disabled={disabled}
              >
                Reset Filters
              </Button>
            ) : totalItems > 0 ? (
              <Button
                variant="outline"
                onClick={() => onPageChange(1)}
                disabled={disabled}
              >
                Return to First Page
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={onCreateExam}
                disabled={disabled}
              >
                Create Exam
              </Button>
            )}
          </div>
        </div>

      /* Exam records */
      ) : (
        <div className="space-y-4">

          {/* Record count */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-text-primary">
              Exam Records
            </h2>

            <p className="text-sm text-text-secondary">
              {totalItems} {totalItems === 1 ? "exam" : "exams"} found
            </p>
          </div>

          {/* Exam table */}
          <ExamTable
            exams={exams}
            onView={onView}
            onEdit={onEdit}
            onCancel={onCancel}
            disabled={disabled}
          />

          {/* Server-side pagination */}
          <Pagination
            currentPage={currentPage}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            pageSizeOptions={[10, 20, 50]}
            disabled={disabled || loading}
          />
        </div>
      )}

    </div>
  );
};

export default ExamListContent;