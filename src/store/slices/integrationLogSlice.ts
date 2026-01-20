// store/slices/integrationLogSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { integrationLogService } from '../../services/integrationLogService';
import type {
  IntegrationLog,
  IntegrationLogResponse,
  FetchIntegrationLogParams,
} from '../../types/integrationLog';

interface IntegrationLogState {
  integrationLogs: IntegrationLog[];
  selectedIntegrationLog: IntegrationLog | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: IntegrationLogState = {
  integrationLogs: [],
  selectedIntegrationLog: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchIntegrationLogs = createAsyncThunk(
  'integrationLog/fetchIntegrationLogs',
  async (params: FetchIntegrationLogParams = {}, { rejectWithValue }) => {
    try {
      const response = await integrationLogService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Integration Logs'
      );
    }
  }
);

// Get by ID
export const fetchIntegrationLogById = createAsyncThunk(
  'integrationLog/fetchIntegrationLogById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await integrationLogService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Integration Log'
      );
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const integrationLogSlice = createSlice({
  name: 'integrationLog',
  initialState,
  reducers: {
    clearSelectedIntegrationLog: (state) => {
      state.selectedIntegrationLog = null;
    },
    clearIntegrationLogError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchIntegrationLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIntegrationLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.integrationLogs = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchIntegrationLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchIntegrationLogById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIntegrationLogById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedIntegrationLog = action.payload;
      })
      .addCase(fetchIntegrationLogById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSelectedIntegrationLog, clearIntegrationLogError } =
  integrationLogSlice.actions;
export default integrationLogSlice.reducer;