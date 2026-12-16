import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  createExam,
  getAllExams,
  getExamById,
  updateExam,
  cancelExam,
} from "./api/exam.api";

// Initial Redux state
const initialState = {
  exams: [],
  selectedExam: null,

  // Pagination
  pagination: {
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  },

  // Loading states
  loading: false,
  detailsLoading: false,
  creating: false,
  updating: false,
  cancelling: false,

  // Error states
  error: null,
  detailsError: null,
  actionError: null,

  // Track active requests to prevent stale responses
  requests: {
    list: null,
    details: null,
    create: null,
    update: null,
    cancel: null,
  },
};

// Extract a safe error message
const getErrorMessage = (error, fallback) => {
  const message = error.response?.data?.message;

  if (typeof message === "string" && message.trim()) {
    return message;
  }

  return fallback;
};

// ==========================================
// ASYNC THUNKS
// ==========================================

// 1. Fetch exams with pagination and filters
export const fetchExams = createAsyncThunk(
  "exams/fetchExams",
  async (params, { rejectWithValue }) => {
    try {
      return await getAllExams(params);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch exams.")
      );
    }
  }
);

// 2. Fetch a single exam
export const fetchExamById = createAsyncThunk(
  "exams/fetchExamById",
  async (id, { rejectWithValue }) => {
    try {
      return await getExamById(id);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch exam details.")
      );
    }
  }
);

// 3. Create a new exam
export const addExam = createAsyncThunk(
  "exams/addExam",
  async ({ examData, file }, { rejectWithValue }) => {
    try {
      return await createExam(examData, file);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to create exam.")
      );
    }
  }
);

// 4. Update an existing exam
export const editExam = createAsyncThunk(
  "exams/editExam",
  async ({ id, examData, file }, { rejectWithValue }) => {
    try {
      return await updateExam(id, examData, file);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to update exam.")
      );
    }
  }
);

// 5. Cancel an exam
export const cancelScheduledExam = createAsyncThunk(
  "exams/cancelScheduledExam",
  async (id, { rejectWithValue }) => {
    try {
      const message = await cancelExam(id);

      return { id, message };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to cancel exam.")
      );
    }
  }
);

// ==========================================
// EXAM SLICE
// ==========================================

const examSlice = createSlice({
  name: "exams",
  initialState,

  reducers: {
    // Clear all exam-related errors
    clearExamError: (state) => {
      state.error = null;
      state.detailsError = null;
      state.actionError = null;
    },

    // Clear selected exam when closing a modal
    clearSelectedExam: (state) => {
      state.selectedExam = null;
      state.detailsError = null;
      state.detailsLoading = false;
      state.requests.details = null;
    },

    // Reset exam state after logout
    resetExamState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // ====================================
      // FETCH ALL EXAMS
      // ====================================

      .addCase(fetchExams.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.requests.list = action.meta.requestId;
      })

      .addCase(fetchExams.fulfilled, (state, action) => {
        // Ignore outdated API responses
        if (
          state.requests.list !== action.meta.requestId
        ) return;

        state.loading = false;
        state.requests.list = null;

        const data = action.payload;

        state.exams = data.content ?? [];

        // Support both Spring Page response formats
        const pageData = data.page ?? data;

        state.pagination = {
          page: pageData.number ?? 0,
          size: pageData.size ?? 10,
          totalElements: pageData.totalElements ?? 0,
          totalPages: pageData.totalPages ?? 0,
        };
      })

      .addCase(fetchExams.rejected, (state, action) => {
        if (
          state.requests.list !== action.meta.requestId
        ) return;

        state.loading = false;
        state.requests.list = null;
        state.error =
          action.payload ?? "Failed to fetch exams.";
      })

      // ====================================
      // FETCH SINGLE EXAM
      // ====================================

      .addCase(fetchExamById.pending, (state, action) => {
        state.detailsLoading = true;
        state.detailsError = null;
        state.selectedExam = null;
        state.requests.details = action.meta.requestId;
      })

      .addCase(fetchExamById.fulfilled, (state, action) => {
        if (
          state.requests.details !== action.meta.requestId
        ) return;

        state.detailsLoading = false;
        state.requests.details = null;
        state.selectedExam = action.payload;
      })

      .addCase(fetchExamById.rejected, (state, action) => {
        if (
          state.requests.details !== action.meta.requestId
        ) return;

        state.detailsLoading = false;
        state.requests.details = null;
        state.detailsError =
          action.payload ?? "Failed to fetch exam details.";
      })

      // ====================================
      // CREATE EXAM
      // ====================================

      .addCase(addExam.pending, (state, action) => {
        state.creating = true;
        state.actionError = null;
        state.requests.create = action.meta.requestId;
      })

      .addCase(addExam.fulfilled, (state, action) => {
        if (
          state.requests.create !== action.meta.requestId
        ) return;

        state.creating = false;
        state.requests.create = null;
      })

      .addCase(addExam.rejected, (state, action) => {
        if (
          state.requests.create !== action.meta.requestId
        ) return;

        state.creating = false;
        state.requests.create = null;
        state.actionError =
          action.payload ?? "Failed to create exam.";
      })

      // ====================================
      // UPDATE EXAM
      // ====================================

      .addCase(editExam.pending, (state, action) => {
        state.updating = true;
        state.actionError = null;
        state.requests.update = action.meta.requestId;
      })

      .addCase(editExam.fulfilled, (state, action) => {
        if (
          state.requests.update !== action.meta.requestId
        ) return;

        state.updating = false;
        state.requests.update = null;
      })

      .addCase(editExam.rejected, (state, action) => {
        if (
          state.requests.update !== action.meta.requestId
        ) return;

        state.updating = false;
        state.requests.update = null;
        state.actionError =
          action.payload ?? "Failed to update exam.";
      })

      // ====================================
      // CANCEL EXAM
      // ====================================

      .addCase(cancelScheduledExam.pending, (state, action) => {
        state.cancelling = true;
        state.actionError = null;
        state.requests.cancel = action.meta.requestId;
      })

      .addCase(cancelScheduledExam.fulfilled, (state, action) => {
        if (
          state.requests.cancel !== action.meta.requestId
        ) return;

        state.cancelling = false;
        state.requests.cancel = null;
      })

      .addCase(cancelScheduledExam.rejected, (state, action) => {
        if (
          state.requests.cancel !== action.meta.requestId
        ) return;

        state.cancelling = false;
        state.requests.cancel = null;
        state.actionError =
          action.payload ?? "Failed to cancel exam.";
      });
  },
});

// Export synchronous actions
export const {
  clearExamError,
  clearSelectedExam,
  resetExamState,
} = examSlice.actions;

// Selectors
export const selectExamState = (state) => state.exams;

export const selectExams = (state) => state.exams.exams;

export const selectSelectedExam = (state) =>
  state.exams.selectedExam;

export const selectExamPagination = (state) =>
  state.exams.pagination;

// Export reducer
export default examSlice.reducer;