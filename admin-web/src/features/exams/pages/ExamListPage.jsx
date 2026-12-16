import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

// Exam components
import ExamListHeader from "../components/ExamListHeader";
import ExamStats from "../components/ExamStats";
import ExamListContent from "../components/ExamListContent";

// Exam modals
import CreateExamModal from "../components/CreateExamModal";
import ViewExamModal from "../components/ViewExamModal";
import EditExamModal from "../components/EditExamModal";
import CancelExamModal from "../components/CancelExamModal";

// Exam hooks
import useExams from "../hooks/useExams";
import useExamFilters from "../hooks/useExamFilters";
import useExamModals from "../hooks/useExamModals";

// Existing college hook
import useColleges from "../../colleges/hooks/useColleges";

// API for global examination statistics
import { getAllExams } from "../api/exam.api";

// Default statistics
const DEFAULT_STATS = {
  total: null,
  scheduled: null,
  released: null,
  cancelled: null,
};

// Statistics query configuration
const STATS_QUERIES = [
  { key: "total" },
  { key: "scheduled", status: "SCHEDULED" },
  { key: "released", status: "RELEASED" },
  { key: "cancelled", status: "CANCELLED" },
];

// Support both Spring Page response formats
const getTotalElements = (response) =>
  response?.page?.totalElements ??
  response?.totalElements ??
  null;

const ExamListPage = () => {
  // Examination state and operations
  const {
    exams,
    selectedExam,
    pagination,
    loading,
    detailsLoading,
    creating,
    updating,
    cancelling,
    isMutating,
    error,
    detailsError,
    actionError,
    getExams,
    getExam,
    createExam,
    updateExam,
    cancelExam,
    resetErrors,
    resetSelectedExam,
  } = useExams();

  // College state and operations
  const {
    colleges,
    loading: collegesLoading,
    error: collegesError,
    getColleges,
  } = useColleges();

  // Filters and pagination
  const {
    filters,
    currentPage,
    pageSize,
    queryParams,
    hasActiveFilters,
    handleFilterChange,
    resetFilters,
    handlePageChange,
    handlePageSizeChange,
  } = useExamFilters();

  // Global statistics state
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  // Prevent stale statistics responses
  const statsRequestRef = useRef(0);

  // Fetch examination records
  const loadExams = useCallback(async () => {
    return getExams(queryParams);
  }, [getExams, queryParams]);

  // Fetch available colleges
  const loadColleges = useCallback(async () => {
    try {
      await getColleges();
    } catch {
      // College errors are handled by Redux
    }
  }, [getColleges]);

  // Fetch global statistics independently of filters
  const loadStats = useCallback(async () => {
    const requestId = ++statsRequestRef.current;

    setStatsLoading(true);
    setStatsError(false);

    try {
      const results = await Promise.allSettled(
        STATS_QUERIES.map(({ status }) =>
          getAllExams({
            page: 0,
            size: 1,
            ...(status ? { status } : {}),
          })
        )
      );

      // Ignore outdated responses
      if (requestId !== statsRequestRef.current) {
        return;
      }

      const nextStats = { ...DEFAULT_STATS };
      let hasError = false;

      results.forEach((result, index) => {
        const key = STATS_QUERIES[index].key;

        if (result.status === "fulfilled") {
          const total = getTotalElements(result.value);

          nextStats[key] = total;

          if (total === null) {
            hasError = true;
          }
        } else {
          hasError = true;
        }
      });

      setStats(nextStats);
      setStatsError(hasError);
    } catch {
      if (requestId === statsRequestRef.current) {
        setStatsError(true);
      }
    } finally {
      if (requestId === statsRequestRef.current) {
        setStatsLoading(false);
      }
    }
  }, []);

  // Load examination records whenever filters
  // or pagination change
  useEffect(() => {
    loadExams().catch(() => {
      // Examination errors are handled by Redux
    });
  }, [loadExams]);

  // Load colleges when the page opens
  useEffect(() => {
    loadColleges();
  }, [loadColleges]);

  // Load global examination statistics
  useEffect(() => {
    loadStats();

    return () => {
      // Invalidate pending statistics requests
      statsRequestRef.current += 1;
    };
  }, [loadStats]);

  // Correct the current page when records
  // no longer exist on the selected page
  useEffect(() => {
    if (loading || error) return;

    // Ensure pagination belongs to the current query
    if (
      pagination.page !== currentPage - 1 ||
      pagination.size !== pageSize
    ) {
      return;
    }

    const lastPage = Math.max(
      1,
      pagination.totalPages
    );

    if (currentPage > lastPage) {
      handlePageChange(lastPage);
    }
  }, [
    loading,
    error,
    pagination.page,
    pagination.size,
    pagination.totalPages,
    currentPage,
    pageSize,
    handlePageChange,
  ]);

  // Refresh records and statistics after
  // successful create, update or cancellation
  const refreshExamData = useCallback(async () => {
    const results = await Promise.allSettled([
      loadExams(),
      loadStats(),
    ]);

    if (results[0].status === "rejected") {
      throw new Error(
        "Unable to refresh examination records."
      );
    }
  }, [loadExams, loadStats]);

  // Manage all examination modal operations
  const {
    isCreateOpen,
    isViewOpen,
    isEditOpen,
    isCancelOpen,

    examToCancel,

    openCreateModal,
    openViewModal,
    openEditModal,
    openCancelModal,
    closeModal,

    retryExamDetails,

    handleCreateExam,
    handleUpdateExam,
    handleCancelExam,
  } = useExamModals({
    getExam,
    createExam,
    updateExam,
    cancelExam,
    resetErrors,
    resetSelectedExam,
    onRefresh: refreshExamData,
    isMutating,
  });

  // Retry loading examination records
  const handleRetryExams = () => {
    loadExams().catch(() => {
      // Examination errors are handled by Redux
    });
  };

  return (
    <section className="space-y-6">

      {/* Page heading */}
      <ExamListHeader
        onCreateExam={openCreateModal}
        disabled={isMutating}
      />

      {/* Global examination statistics */}
      <ExamStats
        stats={stats}
        loading={statsLoading}
      />

      {/* Statistics error state */}
      {statsError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3"
        >
          <p className="text-xs text-amber-800">
            Some examination statistics are
            unavailable.
          </p>

          <button
            type="button"
            onClick={loadStats}
            disabled={statsLoading}
            className="text-xs font-semibold text-amber-800 underline disabled:opacity-50"
          >
            Retry Statistics
          </button>
        </div>
      )}

      {/* College data error state */}
      {collegesError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3"
        >
          <p className="text-xs text-amber-800">
            Unable to load college information.
            College selection may be unavailable.
          </p>

          <button
            type="button"
            onClick={loadColleges}
            disabled={collegesLoading}
            className="text-xs font-semibold text-amber-800 underline disabled:opacity-50"
          >
            Retry Colleges
          </button>
        </div>
      )}

      {/* Filters, table and pagination */}
      <ExamListContent
        exams={exams}
        colleges={colleges}
        loading={loading}
        collegesLoading={collegesLoading}
        error={error}
        disabled={isMutating}

        // Filters
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onFilterChange={handleFilterChange}
        onResetFilters={resetFilters}

        // Pagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={pagination.totalElements}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}

        // Exam operations
        onView={openViewModal}
        onEdit={openEditModal}
        onCancel={openCancelModal}
        onCreateExam={openCreateModal}
        onRetry={handleRetryExams}
      />

      {/* Create Exam Modal */}
      <CreateExamModal
        open={isCreateOpen}
        onClose={closeModal}
        onSubmit={handleCreateExam}

        colleges={colleges}
        collegesLoading={collegesLoading}
        collegesError={collegesError}
        onRetryColleges={loadColleges}

        loading={creating}
        error={actionError}
      />

      {/* View Exam Modal */}
      <ViewExamModal
        open={isViewOpen}
        onClose={closeModal}

        exam={selectedExam}
        loading={detailsLoading}
        error={detailsError}
        onRetry={retryExamDetails}

        colleges={colleges}
        collegesLoading={collegesLoading}
        collegesError={collegesError}
      />

      {/* Edit Exam Modal */}
      <EditExamModal
        open={isEditOpen}
        onClose={closeModal}
        onSubmit={handleUpdateExam}

        exam={selectedExam}
        detailsLoading={detailsLoading}
        detailsError={detailsError}
        onRetry={retryExamDetails}

        colleges={colleges}
        collegesLoading={collegesLoading}
        collegesError={collegesError}
        onRetryColleges={loadColleges}

        loading={updating}
        error={actionError}
      />

      {/* Cancel Exam Modal */}
      <CancelExamModal
        open={isCancelOpen}
        onClose={closeModal}
        onConfirm={handleCancelExam}

        exam={examToCancel}
        loading={cancelling}
        error={actionError}
      />

    </section>
  );
};

export default ExamListPage;