// store/slices/pjpCallSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { pjpCallService } from '../../services/pjpCallService';
import type {
  PJPCall,
  PJPCallResponse,
  FetchPJPCallParams,
  PJPCallRequest,
} from '../../types/pjpCall';

interface PJPCallState {
  pjpCalls: PJPCall[];
  selectedPJPCall: PJPCall | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: PJPCallState = {
  pjpCalls: [],
  selectedPJPCall: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchPJPCalls = createAsyncThunk(
  'pjpCall/fetchPJPCalls',
  async (params: FetchPJPCallParams = {}, { rejectWithValue }) => {
    try {
      const response = await pjpCallService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch PJP Calls'
      );
    }
  }
);

// Get by ID
export const fetchPJPCallById = createAsyncThunk(
  'pjpCall/fetchPJPCallById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await pjpCallService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch PJP Call'
      );
    }
  }
);

// Create
export const createPJPCall = createAsyncThunk(
  'pjpCall/createPJPCall',
  async (payload: Partial<PJPCallRequest>, { rejectWithValue }) => {
    try {
      const createdPJPCall = await pjpCallService.create(payload);
      return createdPJPCall;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create PJP Call',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updatePJPCall = createAsyncThunk(
  'pjpCall/updatePJPCall',
  async (
    { id, payload }: { id: string; payload: Partial<PJPCall> },
    { rejectWithValue }
  ) => {
    try {
      const updatedPJPCall = await pjpCallService.update(id, payload);
      return updatedPJPCall;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update PJP Call';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deletePJPCall = createAsyncThunk(
  'pjpCall/deletePJPCall',
  async (id: string, { rejectWithValue }) => {
    try {
      await pjpCallService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete PJP Call',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const pjpCallSlice = createSlice({
  name: 'pjpCall',
  initialState,
  reducers: {
    clearSelectedPJPCall: (state) => {
      state.selectedPJPCall = null;
    },
    clearPJPCallError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchPJPCalls.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPJPCalls.fulfilled, (state, action) => {
        state.loading = false;
        state.pjpCalls = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPJPCalls.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchPJPCallById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPJPCallById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPJPCall = action.payload;
      })
      .addCase(fetchPJPCallById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createPJPCall.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPJPCall.fulfilled, (state, action) => {
        state.loading = false;
        state.pjpCalls.push(action.payload);
      })
      .addCase(createPJPCall.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create PJP Call';
        } else {
          state.error = (action.payload as string) || 'Failed to create PJP Call';
        }
      });

    // Update by ID
    builder
      .addCase(updatePJPCall.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePJPCall.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPJPCall = action.payload;

        const index = state.pjpCalls.findIndex((pc) => pc.id === action.payload.id);
        if (index !== -1) {
          state.pjpCalls[index] = action.payload;
        }
      })
      .addCase(updatePJPCall.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deletePJPCall.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePJPCall.fulfilled, (state, action) => {
        state.loading = false;
        state.pjpCalls = state.pjpCalls.filter(
          (pc: any) => pc.id !== parseInt(action.payload)
        );
      })
      .addCase(deletePJPCall.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete PJP Call';
        } else {
          state.error = (action.payload as string) || 'Failed to delete PJP Call';
        }
      });
  },
});

export const { clearSelectedPJPCall, clearPJPCallError } = pjpCallSlice.actions;
export default pjpCallSlice.reducer;