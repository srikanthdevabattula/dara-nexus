import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  selectCollegeState,
  fetchColleges,
  fetchCollegeById,
  addCollege,
  editCollege,
  removeCollege,
  clearCollegeError,
  clearSelectedCollege,
} from "../collegeSlice";

// Custom hook for College Management
const useColleges = () => {
  const dispatch = useDispatch();

  // Retrieve college state from Redux
  const {
    colleges,
    selectedCollege,
    loading,
    detailsLoading,
    creating,
    updating,
    deleting,
    error,
    detailsError,
    actionError,
  } = useSelector(selectCollegeState);

  // ==========================================
  // 1. FETCH ALL COLLEGES
  // ==========================================

  const getColleges = useCallback(() => {
    return dispatch(fetchColleges()).unwrap();
  }, [dispatch]);

  // ==========================================
  // 2. FETCH COLLEGE BY ID
  // ==========================================

  const getCollege = useCallback(
    (id) => {
      return dispatch(fetchCollegeById(id)).unwrap();
    },
    [dispatch]
  );

  // ==========================================
  // 3. REGISTER COLLEGE
  // ==========================================

  const createCollege = useCallback(
    (collegeData) => {
      return dispatch(addCollege(collegeData)).unwrap();
    },
    [dispatch]
  );

  // ==========================================
  // 4. UPDATE COLLEGE
  // ==========================================

  const updateCollege = useCallback(
    (id, collegeData) => {
      return dispatch(
        editCollege({ id, collegeData })
      ).unwrap();
    },
    [dispatch]
  );

  // ==========================================
  // 5. DELETE COLLEGE
  // ==========================================

  const deleteCollege = useCallback(
    (id) => {
      return dispatch(removeCollege(id)).unwrap();
    },
    [dispatch]
  );

  // ==========================================
  // RESET ACTIONS
  // ==========================================

  // Clear college-related errors
  const resetErrors = useCallback(() => {
    dispatch(clearCollegeError());
  }, [dispatch]);

  // Clear currently selected college
  const resetSelectedCollege = useCallback(() => {
    dispatch(clearSelectedCollege());
  }, [dispatch]);

  // Check whether a modification is in progress
  const isMutating = creating || updating || deleting;

  // Expose college state and actions
  return {
    // Data
    colleges,
    selectedCollege,

    // Loading states
    loading,
    detailsLoading,
    creating,
    updating,
    deleting,
    isMutating,

    // Error states
    error,
    detailsError,
    actionError,

    // CRUD operations
    getColleges,
    getCollege,
    createCollege,
    updateCollege,
    deleteCollege,

    // Reset actions
    resetErrors,
    resetSelectedCollege,
  };
};

export default useColleges;