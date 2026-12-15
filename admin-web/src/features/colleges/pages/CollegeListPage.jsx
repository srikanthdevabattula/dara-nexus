import { useEffect, useRef } from "react";

// Hooks
import useColleges from "../hooks/useColleges";
import useCollegeFilters from "../hooks/useCollegeFilters";
import useCollegeModals from "../hooks/useCollegeModals";

// Components
import CollegeListHeader from "../components/CollegeListHeader";
import CollegeStats from "../components/CollegeStats";
import CollegeListContent from "../components/CollegeListContent";
import AddCollegeModal from "../components/AddCollegeModal";
import ViewCollegeModal from "../components/ViewCollegeModal";
import EditCollegeModal from "../components/EditCollegeModal";
import DeleteCollegeModal from "../components/DeleteCollegeModal";

const CollegeListPage = () => {
  // Redux data and API actions
  const {
    colleges,
    loading,
    error,
    getColleges,
    isMutating,
    detailsLoading,
  } = useColleges();

  // Search, filtering and pagination
  const filters = useCollegeFilters(colleges);

  // Modal states and handlers
  const modals = useCollegeModals();

  // Prevent duplicate initial API requests
  const hasFetched = useRef(false);

  // Fetch colleges when the page loads
  useEffect(() => {
    if (hasFetched.current) return;

    hasFetched.current = true;

    getColleges().catch(() => {
      // Redux handles API errors
    });
  }, [getColleges]);

  // Retry failed college list request
  const handleRetry = async () => {
    try {
      await getColleges();
    } catch {
      // Redux handles API errors
    }
  };

  return (
    <section className="space-y-6">
      {/* Page heading */}
      <CollegeListHeader
        onAdd={modals.handleOpenAddModal}
        disabled={
          loading ||
          Boolean(error) ||
          isMutating ||
          detailsLoading
        }
      />

      {/* College statistics */}
      <CollegeStats
        colleges={colleges}
        loading={loading}
        error={error}
      />

      {/* College list */}
      <CollegeListContent
        colleges={colleges}
        loading={loading}
        error={error}
        disabled={isMutating || detailsLoading}
        filters={filters}
        onRetry={handleRetry}
        onView={modals.handleViewCollege}
        onEdit={modals.handleEditCollege}
        onDelete={modals.handleDeleteCollege}
      />

      {/* Add College modal */}
      <AddCollegeModal
        open={modals.addModalOpen}
        onClose={modals.handleCloseAddModal}
        onSuccess={filters.handleResetFilters}
      />

      {/* View College modal */}
      <ViewCollegeModal
        open={modals.viewModalOpen}
        collegeId={modals.selectedCollegeId}
        onClose={modals.handleCloseViewModal}
      />

      {/* Edit College modal */}
      <EditCollegeModal
        open={modals.editModalOpen}
        collegeId={modals.selectedCollegeId}
        onClose={modals.handleCloseEditModal}
      />

      {/* Delete College modal */}
      <DeleteCollegeModal
        open={modals.deleteModalOpen}
        college={modals.collegeToDelete}
        onClose={modals.handleCloseDeleteModal}
      />
    </section>
  );
};

export default CollegeListPage;