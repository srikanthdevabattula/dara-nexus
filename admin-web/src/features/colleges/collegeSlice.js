import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import * as collegeApi from "./api/college.api";
import { getErrorMessage } from "../../utils/errorHandler";

// ==========================================
// INITIAL STATE
// ==========================================

const initialState = {
  colleges: [],
  selectedCollege: null,

  // Separate loading states for each operation
  loading: false,
  detailsLoading: false,
  creating: false,
  updating: false,
  deleting: false,

  // Separate error states
  error: null,
  detailsError: null,
  actionError: null,
};

// ==========================================
// 1. FETCH ALL COLLEGES
// ==========================================

export const fetchColleges = createAsyncThunk(
  "colleges/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await collegeApi.getAllColleges();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch colleges.")
      );
    }
  }
);

// ==========================================
// 2. FETCH COLLEGE BY ID
// ==========================================

export const fetchCollegeById = createAsyncThunk(
  "colleges/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      return await collegeApi.getCollegeById(id);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch college details.")
      );
    }
  }
);

// ==========================================
// 3. CREATE COLLEGE
// ==========================================

export const addCollege = createAsyncThunk(
  "colleges/create",
  async (collegeData, { rejectWithValue }) => {
    try {
      return await collegeApi.createCollege(collegeData);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to register college.")
      );
    }
  }
);

// ==========================================
// 4. UPDATE COLLEGE
// ==========================================

export const editCollege = createAsyncThunk(
  "colleges/update",
  async ({ id, collegeData }, { rejectWithValue }) => {
    try {
      return await collegeApi.updateCollege(id, collegeData);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to update college.")
      );
    }
  }
);

// ==========================================
// 5. DELETE COLLEGE
// ==========================================

export const removeCollege = createAsyncThunk(
  "colleges/delete",
  async (id, { rejectWithValue }) => {
    try {
      const message = await collegeApi.deleteCollege(id);

      // Return ID to remove the college from Redux
      return { id, message };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to delete college.")
      );
    }
  }
);

// ==========================================
// COLLEGE SLICE
// ==========================================

const collegeSlice = createSlice({
  name: "colleges",

  initialState,

  reducers: {
    // Clear all college-related errors
    clearCollegeError: (state) => {
      state.error = null;
      state.detailsError = null;
      state.actionError = null;
    },

    // Clear selected college when closing details
    clearSelectedCollege: (state) => {
      state.selectedCollege = null;
      state.detailsError = null;
    },

    // Reset complete college state
    resetCollegeState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // ====================================
      // FETCH ALL COLLEGES
      // ====================================

      .addCase(fetchColleges.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchColleges.fulfilled, (state, action) => {
        state.loading = false;
        state.colleges = action.payload;
      })

      .addCase(fetchColleges.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Failed to fetch colleges.";
      })

      // ====================================
      // FETCH COLLEGE BY ID
      // ====================================

      .addCase(fetchCollegeById.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = null;
        state.selectedCollege = null;
      })

      .addCase(fetchCollegeById.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedCollege = action.payload;
      })

      .addCase(fetchCollegeById.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError =
          action.payload || "Failed to fetch college details.";
      })

      // ====================================
      // CREATE COLLEGE
      // ====================================

      .addCase(addCollege.pending, (state) => {
        state.creating = true;
        state.actionError = null;
      })

      .addCase(addCollege.fulfilled, (state, action) => {
        state.creating = false;

        // Add newly registered college to the list
        state.colleges.unshift(action.payload);
      })

      .addCase(addCollege.rejected, (state, action) => {
        state.creating = false;
        state.actionError =
          action.payload || "Failed to register college.";
      })

      // ====================================
      // UPDATE COLLEGE
      // ====================================

      .addCase(editCollege.pending, (state) => {
        state.updating = true;
        state.actionError = null;
      })

      .addCase(editCollege.fulfilled, (state, action) => {
        state.updating = false;

        const updatedCollege = action.payload;

        const index = state.colleges.findIndex(
          (college) => college.id === updatedCollege.id
        );

        // Replace the existing college
        if (index !== -1) {
          state.colleges[index] = updatedCollege;
        }

        // Update selected college if currently opened
        if (
          state.selectedCollege?.id === updatedCollege.id
        ) {
          state.selectedCollege = updatedCollege;
        }
      })

      .addCase(editCollege.rejected, (state, action) => {
        state.updating = false;
        state.actionError =
          action.payload || "Failed to update college.";
      })

      // ====================================
      // DELETE COLLEGE
      // ====================================

      .addCase(removeCollege.pending, (state) => {
        state.deleting = true;
        state.actionError = null;
      })

      .addCase(removeCollege.fulfilled, (state, action) => {
        state.deleting = false;

        // Remove deleted college from the list
        state.colleges = state.colleges.filter(
          (college) => college.id !== action.payload.id
        );

        // Clear selected college if it was deleted
        if (
          state.selectedCollege?.id === action.payload.id
        ) {
          state.selectedCollege = null;
        }
      })

      .addCase(removeCollege.rejected, (state, action) => {
        state.deleting = false;
        state.actionError =
          action.payload || "Failed to delete college.";
      });
  },
});

// ==========================================
// EXPORT ACTIONS
// ==========================================

export const {
  clearCollegeError,
  clearSelectedCollege,
  resetCollegeState,
} = collegeSlice.actions;

// ==========================================
// SELECTORS
// ==========================================

export const selectCollegeState = (state) => state.colleges;

export const selectColleges = (state) =>
  state.colleges.colleges;

export const selectSelectedCollege = (state) =>
  state.colleges.selectedCollege;

export default collegeSlice.reducer;