import {
  GraduationCap,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import CollegeTable from "./CollegeTable";
import CollegeFilters from "./CollegeFilters";

import Button from "../../../components/ui/Button";
import Loader from "../../../components/ui/Loader";
import Pagination from "../../../components/ui/Pagination";

// Display registered colleges and handle UI states
const CollegeListContent = ({
  colleges = [],
  loading = false,
  error = null,
  disabled = false,
  filters,
  onRetry,
  onView,
  onEdit,
  onDelete,
}) => {
  // Render content based on the current state
  const renderContent = () => {
    // Loading state
    if (loading) {
      return (
        <div className="flex min-h-56 items-center justify-center">
          <Loader size="lg" message="Loading colleges..." />
        </div>
      );
    }

    // API error state
    if (error) {
      return (
        <div className="flex min-h-56 flex-col items-center
                        justify-center gap-3 p-6 text-center">

          <AlertCircle
            size={36}
            className="text-error"
            aria-hidden="true"
          />

          <h3 className="font-semibold text-text-primary">
            Unable to load colleges
          </h3>

          <p className="text-sm text-text-secondary">
            {error}
          </p>

          <Button variant="outline" onClick={onRetry}>
            <RefreshCw size={16} />
            Try again
          </Button>
        </div>
      );
    }

    // Empty college list
    if (colleges.length === 0) {
      return (
        <div className="flex min-h-56 flex-col items-center
                        justify-center gap-3 p-6 text-center">

          <GraduationCap
            size={42}
            className="text-text-secondary"
            aria-hidden="true"
          />

          <h3 className="font-semibold text-text-primary">
            No colleges registered
          </h3>

          <p className="text-sm text-text-secondary">
            Registered colleges will appear here.
          </p>
        </div>
      );
    }

    // College table and pagination
    return (
      <>
        <CollegeTable
          colleges={filters.paginatedColleges}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          disabled={disabled}
        />

        <Pagination
          currentPage={filters.currentPage}
          pageSize={filters.pageSize}
          totalItems={filters.totalItems}
          onPageChange={filters.handlePageChange}
          onPageSizeChange={filters.handlePageSizeChange}
        />
      </>
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border
                    border-border bg-white shadow-sm">

      {/* Section heading */}
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Registered Colleges
        </h2>

        <p className="mt-1 text-sm text-text-secondary">
          View and manage all registered colleges.
        </p>
      </div>

      {/* Search and status filters */}
      <CollegeFilters
        search={filters.search}
        status={filters.status}
        onSearchChange={filters.handleSearchChange}
        onStatusChange={filters.handleStatusChange}
        onReset={filters.handleResetFilters}
        disabled={loading || Boolean(error)}
      />

      {/* Render current content */}
      {renderContent()}

    </div>
  );
};

export default CollegeListContent;