// store/slices/returnRequestSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { returnRequestService } from '../../services/returnRequestService';
import type {
  ReturnRequest,
  ReturnRequestResponse,
  FetchReturnRequestParams,
  ReturnRequestRequest,
} from '../../types/returnRequest';

interface ReturnRequestState {
  returnRequests: ReturnRequest[];
  selectedReturnRequest: ReturnRequest | null;
  currentReturnRequest: ReturnRequest | null; // Alias untuk backward compatibility
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: ReturnRequestState = {
  returnRequests: [],
  selectedReturnRequest: null,
  currentReturnRequest: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchReturnRequests = createAsyncThunk(
  'returnRequest/fetchReturnRequests',
  async (params: FetchReturnRequestParams = {}, { rejectWithValue }) => {
    try {
      const response = await returnRequestService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Return Requests'
      );
    }
  }
);

// Get by ID
export const fetchReturnRequestById = createAsyncThunk(
  'returnRequest/fetchReturnRequestById',
  async (id: number | string, { rejectWithValue }) => {
    try {
      const response = await returnRequestService.getById(String(id));
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Return Request'
      );
    }
  }
);

// Create
export const createReturnRequest = createAsyncThunk(
  'returnRequest/createReturnRequest',
  async (payload: Partial<ReturnRequestRequest>, { rejectWithValue }) => {
    try {
      const createdReturnRequest = await returnRequestService.create(payload);
      return createdReturnRequest;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create Return Request',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updateReturnRequest = createAsyncThunk(
  'returnRequest/updateReturnRequest',
  async (
    { id, data }: { id: number | string; data: Partial<ReturnRequest> },
    { rejectWithValue }
  ) => {
    try {
      const updatedReturnRequest = await returnRequestService.update(String(id), data);
      return updatedReturnRequest;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update Return Request';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deleteReturnRequest = createAsyncThunk(
  'returnRequest/deleteReturnRequest',
  async (id: number | string, { rejectWithValue }) => {
    try {
      await returnRequestService.delete(String(id));
      return String(id);
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete Return Request',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// 🔹 Submit Return Request by ID
export const submitReturnRequest = createAsyncThunk(
  'returnRequest/submitReturnRequest',
  async (id: number | string, { rejectWithValue }) => {
    try {
      const submittedReturnRequest = await returnRequestService.submit(String(id));
      return submittedReturnRequest;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to submit Return Request',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const cancelReturnRequest = createAsyncThunk(
  'returnRequest/cancelReturnRequest',
  async (id: number | string, { rejectWithValue }) => {
    try {
      const cancelledReturnRequest = await returnRequestService.cancel(String(id));
      return cancelledReturnRequest;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to cancel Return Request',
      };
      return rejectWithValue(errResponse);
    }
  }
);



// =======================================
// 🔹 Slice Definition
// =======================================

const returnRequestSlice = createSlice({
  name: 'returnRequest',
  initialState,
  reducers: {
    clearSelectedReturnRequest: (state) => {
      state.selectedReturnRequest = null;
      state.currentReturnRequest = null;
    },
    clearReturnRequestError: (state) => {
      state.error = null;
    },
    setSelectedReturnRequest: (state, action) => {
      state.selectedReturnRequest = action.payload;
      state.currentReturnRequest = action.payload;
    },
  },
  extraReducers: (builder) => {
    // =======================================
    // Fetch all Return Requests
    // =======================================
    builder
      .addCase(fetchReturnRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReturnRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.returnRequests = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchReturnRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // =======================================
    // Fetch Return Request by ID
    // =======================================
    builder
      .addCase(fetchReturnRequestById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReturnRequestById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedReturnRequest = action.payload;
        state.currentReturnRequest = action.payload;
      })
      .addCase(fetchReturnRequestById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.selectedReturnRequest = null;
        state.currentReturnRequest = null;
      });

    // =======================================
    // Create Return Request
    // =======================================
    builder
      .addCase(createReturnRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReturnRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.returnRequests.unshift(action.payload);
        state.selectedReturnRequest = action.payload;
        state.currentReturnRequest = action.payload;
      })
      .addCase(createReturnRequest.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create Return Request';
        } else {
          state.error = (action.payload as string) || 'Failed to create Return Request';
        }
      });

    // =======================================
    // Update Return Request by ID
    // =======================================
    builder
      .addCase(updateReturnRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateReturnRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedReturnRequest = action.payload;
        state.currentReturnRequest = action.payload;

        // Update dalam array returnRequests
        const index = state.returnRequests.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.returnRequests[index] = action.payload;
        }
      })
      .addCase(updateReturnRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // =======================================
    // Delete Return Request by ID
    // =======================================
    builder
      .addCase(deleteReturnRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteReturnRequest.fulfilled, (state, action) => {
        state.loading = false;
        
        // Hapus dari array
        state.returnRequests = state.returnRequests.filter(
          (r) => r.id !== parseInt(action.payload)
        );

        // Clear selected jika yang dihapus adalah yang sedang dipilih
        if (state.selectedReturnRequest?.id === parseInt(action.payload)) {
          state.selectedReturnRequest = null;
          state.currentReturnRequest = null;
        }
      })
      .addCase(deleteReturnRequest.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to delete Return Request';
        } else {
          state.error = (action.payload as string) || 'Failed to delete Return Request';
        }
      });

      builder
  .addCase(cancelReturnRequest.pending, (state) => {
    state.loading = true;
    state.error = null;
  })
  .addCase(cancelReturnRequest.fulfilled, (state, action) => {
    state.loading = false;
    state.selectedReturnRequest = action.payload;
    state.currentReturnRequest = action.payload;

    // Update dalam array returnRequests
    const index = state.returnRequests.findIndex((r) => r.id === action.payload.id);
    if (index !== -1) {
      state.returnRequests[index] = action.payload;
    }
  })
  .addCase(cancelReturnRequest.rejected, (state, action) => {
    state.loading = false;
    if (action.payload && typeof action.payload === 'object') {
      const payload = action.payload as { message?: string; error?: string };
      state.error = payload.error || payload.message || 'Failed to cancel Return Request';
    } else {
      state.error = (action.payload as string) || 'Failed to cancel Return Request';
    }
  });

    // =======================================
    // Submit Return Request by ID
    // =======================================
    builder
      .addCase(submitReturnRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitReturnRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedReturnRequest = action.payload;
        state.currentReturnRequest = action.payload;

        // Update dalam array returnRequests
        const index = state.returnRequests.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.returnRequests[index] = action.payload;
        }
      })
      .addCase(submitReturnRequest.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to submit Return Request';
        } else {
          state.error = (action.payload as string) || 'Failed to submit Return Request';
        }
      });
  },
});

// =======================================
// 🔹 Export Actions & Reducer
// =======================================
export const { 
  clearSelectedReturnRequest, 
  clearReturnRequestError,
  setSelectedReturnRequest 
} = returnRequestSlice.actions;

export default returnRequestSlice.reducer;