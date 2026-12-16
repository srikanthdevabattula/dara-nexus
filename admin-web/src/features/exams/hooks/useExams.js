import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchExams,
  fetchExamById,
  addExam,
  editExam,
  cancelScheduledExam,
  clearExamError,
  clearSelectedExam,
  selectExamState,
} from "../examSlice";

const useExams = () => {
  const dispatch = useDispatch();

  // Get exam state from Redux
  const {
    exams,
    selectedExam,
    pagination,
    loading,
    detailsLoading,
    creating,
    updating,
    cancelling,
    error,
    detailsError,
    actionError,
  } = useSelector(selectExamState);

  // Fetch exams with pagination and filters
  const getExams = useCallback(
    (params = {}) => {
      return dispatch(fetchExams(params)).unwrap();
    },
    [dispatch]
  );

  // Fetch individual exam details
  const getExam = useCallback(
    (id) => {
      return dispatch(fetchExamById(id)).unwrap();
    },
    [dispatch]
  );

  // Create exam with mandatory PDF
  const createExam = useCallback(
    (examData, file) => {
      return dispatch(
        addExam({ examData, file })
      ).unwrap();
    },
    [dispatch]
  );

  // Update exam with optional PDF replacement
  const updateExam = useCallback(
    (id, examData, file) => {
      return dispatch(
        editExam({ id, examData, file })
      ).unwrap();
    },
    [dispatch]
  );

  // Cancel a scheduled exam
  const cancelExam = useCallback(
    (id) => {
      return dispatch(
        cancelScheduledExam(id)
      ).unwrap();
    },
    [dispatch]
  );

  // Clear exam-related errors
  const resetErrors = useCallback(() => {
    dispatch(clearExamError());
  }, [dispatch]);

  // Clear selected exam when closing a modal
  const resetSelectedExam = useCallback(() => {
    dispatch(clearSelectedExam());
  }, [dispatch]);

  // Check whether any mutation is in progress
  const isMutating = creating || updating || cancelling;

  return {
    // Exam data
    exams,
    selectedExam,
    pagination,

    // Loading states
    loading,
    detailsLoading,
    creating,
    updating,
    cancelling,
    isMutating,

    // Error states
    error,
    detailsError,
    actionError,

    // API operations
    getExams,
    getExam,
    createExam,
    updateExam,
    cancelExam,

    // State cleanup
    resetErrors,
    resetSelectedExam,
  };
};

export default useExams;