import { useState } from "react";
import useColleges from "./useColleges";

// Manage college modal states and actions
const useCollegeModals = () => {
  const {
    getCollege,
    resetErrors,
    resetSelectedCollege,
    detailsLoading,
    isMutating,
  } = useColleges();

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Selected college states
  const [selectedCollegeId, setSelectedCollegeId] = useState(null);
  const [collegeToDelete, setCollegeToDelete] = useState(null);

  // Prevent multiple modals from opening
  const isModalOpen =
    addModalOpen ||
    viewModalOpen ||
    editModalOpen ||
    deleteModalOpen;

  // Open Add College modal
  const handleOpenAddModal = () => {
    if (isMutating || detailsLoading || isModalOpen) return;

    resetErrors();
    setAddModalOpen(true);
  };

  // Close Add College modal
  const handleCloseAddModal = () => {
    setAddModalOpen(false);
  };

  // Common function for View and Edit
  const openCollegeModal = async (id, setModalOpen) => {
    if (
      id == null ||
      detailsLoading ||
      isMutating ||
      isModalOpen
    ) return;

    resetSelectedCollege();
    resetErrors();

    setSelectedCollegeId(id);
    setModalOpen(true);

    try {
      // GET /api/v1/colleges/{id}
      await getCollege(id);
    } catch {
      // Redux handles API errors
    }
  };

  // Common closing function for View and Edit
  const closeCollegeModal = (setModalOpen) => {
    setModalOpen(false);
    setSelectedCollegeId(null);
    resetSelectedCollege();
  };

  // Open View College modal
  const handleViewCollege = (id) => {
    return openCollegeModal(id, setViewModalOpen);
  };

  // Close View College modal
  const handleCloseViewModal = () => {
    closeCollegeModal(setViewModalOpen);
  };

  // Open Edit College modal
  const handleEditCollege = (id) => {
    return openCollegeModal(id, setEditModalOpen);
  };

  // Close Edit College modal
  const handleCloseEditModal = () => {
    if (isMutating) return;

    closeCollegeModal(setEditModalOpen);
  };

  // Open Delete College modal
  const handleDeleteCollege = (college) => {
    if (
      college?.id == null ||
      isMutating ||
      detailsLoading ||
      isModalOpen
    ) return;

    resetErrors();

    setCollegeToDelete(college);
    setDeleteModalOpen(true);
  };

  // Close Delete College modal
  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
    setCollegeToDelete(null);
    resetErrors();
  };

  return {
    addModalOpen,
    viewModalOpen,
    editModalOpen,
    deleteModalOpen,

    selectedCollegeId,
    collegeToDelete,

    handleOpenAddModal,
    handleCloseAddModal,

    handleViewCollege,
    handleCloseViewModal,

    handleEditCollege,
    handleCloseEditModal,

    handleDeleteCollege,
    handleCloseDeleteModal,
  };
};

export default useCollegeModals;