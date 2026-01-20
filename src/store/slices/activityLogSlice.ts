// store/slices/activityLogSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { activityLogService } from '../../services/activityLogService';
import type {
  ActivityLog,
  ActivityLogResponse,
  FetchActivityLogParams,
} from '../../types/activityLog';

interface ActivityLogState {
  activityLogs: ActivityLog[];
  selectedActivityLog: ActivityLog | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: ActivityLogState = {
  activityLogs: [],
  selectedActivityLog: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchActivityLogs = createAsyncThunk(
  'activityLog/fetchActivityLogs',
  async (params: FetchActivityLogParams = {}, { rejectWithValue }) => {
    try {
      const response = await activityLogService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Activity Logs'
      );
    }
  }
);

// Get by ID
export const fetchActivityLogById = createAsyncThunk(
  'activityLog/fetchActivityLogById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await activityLogService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Activity Log'
      );
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const activityLogSlice = createSlice({
  name: 'activityLog',
  initialState,
  reducers: {
    clearSelectedActivityLog: (state) => {
      state.selectedActivityLog = null;
    },
    clearActivityLogError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchActivityLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivityLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.activityLogs = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchActivityLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchActivityLogById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivityLogById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedActivityLog = action.payload;
      })
      .addCase(fetchActivityLogById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSelectedActivityLog, clearActivityLogError } =
  activityLogSlice.actions;
export default activityLogSlice.reducer;