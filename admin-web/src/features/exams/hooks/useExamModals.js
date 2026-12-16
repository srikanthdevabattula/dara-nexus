import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";

const useExamModals = ({
  getExam,
  createExam,
  updateExam,
  cancelExam,
  resetErrors,
  resetSelectedExam,
  onRefresh,
  isMutating = false,
}) => {
  // Only one modal can be open at a time
  const [activeModal, setActiveModal] = useState(null);

  // Selected exam information
  const [selectedExamId, setSelectedExamId] = useState(null);
  const [examToCancel, setExamToCancel] = useState(null);

  // Prevent duplicate mutation requests
  const submittingRef = useRef(false);

  // Track modal operations and ignore stale responses
  const operationRef = useRef(0);

  // Prevent updates after component unmount
  useEffect(() => {
    return () => {
      operationRef.current += 1;
    };
  }, []);

  // Check whether an operation is running
  const isBusy = () =>
    isMutating || submittingRef.current;

  // Clear existing modal data
  const clearModalData = () => {
    resetErrors();
    resetSelectedExam();

    setSelectedExamId(null);
    setExamToCancel(null);
  };

  // Close the current modal
  const closeModal = () => {
    if (isBusy()) return;

    // Invalidate pending detail requests
    operationRef.current += 1;

    setActiveModal(null);
    clearModalData();
  };

  // Open Create Exam modal
  const openCreateModal = () => {
    if (isBusy()) return;

    operationRef.current += 1;

    clearModalData();
    setActiveModal("create");
  };

  // Shared operation for View and Edit modals
  const openExamDetailsModal = async (id, mode) => {
    if (isBusy() || id == null) return;

    const operationId = ++operationRef.current;

    clearModalData();

    setSelectedExamId(id);
    setActiveModal(mode);

    try {
      // Fetch complete exam details
      const exam = await getExam(id);

      // Ignore responses from previously opened modals
      if (operationId !== operationRef.current) {
        return;
      }

      // Only scheduled exams can be edited
      if (
        mode === "edit" &&
        exam.status !== "SCHEDULED"
      ) {
        toast.error(
          "Only scheduled exams can be edited."
        );

        setActiveModal(null);
        clearModalData();
      }
    } catch {
      // Details errors are handled by Redux
      // Keep the modal open to display the error
    }
  };

  // Open View Exam modal
  const openViewModal = (id) => {
    return openExamDetailsModal(id, "view");
  };

  // Open Edit Exam modal
  const openEditModal = (id) => {
    return openExamDetailsModal(id, "edit");
  };

  // Retry loading selected exam details
  const retryExamDetails = () => {
    if (
      selectedExamId == null ||
      !["view", "edit"].includes(activeModal)
    ) {
      return;
    }

    return openExamDetailsModal(
      selectedExamId,
      activeModal
    );
  };

  // Open Cancel Exam confirmation modal
  const openCancelModal = (exam) => {
    if (isBusy() || !exam) return;

    if (exam.status !== "SCHEDULED") {
      toast.error(
        "Only scheduled exams can be cancelled."
      );
      return;
    }

    operationRef.current += 1;

    clearModalData();

    setSelectedExamId(exam.id);
    setExamToCancel(exam);
    setActiveModal("cancel");
  };

  // Refresh records after successful operations
  const refreshExamData = async (operationId) => {
    try {
      await onRefresh?.();
    } catch {
      // Do not report a successful mutation as failed
      if (operationId === operationRef.current) {
        toast.error(
          "Exam saved, but refreshing records failed."
        );
      }
    }
  };

  // Shared mutation handler
  const executeMutation = async (
    operation,
    successMessage
  ) => {
    if (isBusy()) return false;

    submittingRef.current = true;

    const operationId = ++operationRef.current;

    resetErrors();

    try {
      // Execute create, update or cancel API
      await operation();

      // Ignore stale responses after unmount
      if (operationId !== operationRef.current) {
        return false;
      }

      toast.success(successMessage);

      // Close modal after successful API response
      setActiveModal(null);
      clearModalData();

      // Refresh exam records and statistics
      await refreshExamData(operationId);

      return true;
    } catch {
      // Redux stores the API error
      // Keep modal open for correction or retry
      return false;
    } finally {
      submittingRef.current = false;
    }
  };

  // Create Exam submission
  const handleCreateExam = (examData, file) => {
    if (activeModal !== "create") return;

    return executeMutation(
      () => createExam(examData, file),
      "Exam created successfully."
    );
  };

  // Edit Exam submission
  const handleUpdateExam = (examData, file) => {
    if (
      activeModal !== "edit" ||
      selectedExamId == null
    ) {
      return;
    }

    return executeMutation(
      () => updateExam(
        selectedExamId,
        examData,
        file
      ),
      "Exam updated successfully."
    );
  };

  // Confirm Exam cancellation
  const handleCancelExam = () => {
    if (
      activeModal !== "cancel" ||
      !examToCancel ||
      examToCancel.status !== "SCHEDULED"
    ) {
      return;
    }

    return executeMutation(
      () => cancelExam(examToCancel.id),
      "Exam cancelled successfully."
    );
  };

  return {
    // Modal state
    activeModal,

    isCreateOpen: activeModal === "create",
    isViewOpen: activeModal === "view",
    isEditOpen: activeModal === "edit",
    isCancelOpen: activeModal === "cancel",

    // Selected exam data
    selectedExamId,
    examToCancel,

    // Open and close operations
    openCreateModal,
    openViewModal,
    openEditModal,
    openCancelModal,
    closeModal,

    // Retry details
    retryExamDetails,

    // Submit operations
    handleCreateExam,
    handleUpdateExam,
    handleCancelExam,
  };
};

export default useExamModals;