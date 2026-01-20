// store/slices/quotationSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { quotationService } from '../../services/quotationService';
import type {
  Quotation,
  QuotationResponse,
  FetchQuotationParams,
  QuotationRequest,
} from '../../types/quotation';

interface QuotationState {
  quotations: Quotation[];
  selectedQuotation: Quotation | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: QuotationState = {
  quotations: [],
  selectedQuotation: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchQuotations = createAsyncThunk(
  'quotation/fetchQuotations',
  async (params: FetchQuotationParams = {}, { rejectWithValue }) => {
    try {
      // ✅ Service akan handle array params serialization
      const response = await quotationService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch quotations');
    }
  }
);

// ... rest of your thunks

export const fetchQuotationByName = createAsyncThunk(
  'quotation/fetchQuotationByName',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await quotationService.getByName(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch quotation');
    }
  }
);

export const createQuotation = createAsyncThunk(
  'quotation/createQuotation',
  async (payload: Partial<QuotationRequest>, { rejectWithValue }) => {
    try {
      const createdQuotation = await quotationService.create(payload);
      return createdQuotation;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create quotation',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateQuotation = createAsyncThunk(
  'quotation/updateQuotation',
  async (
    { id, payload }: { id: number; payload: Partial<Quotation> },
    { rejectWithValue }
  ) => {
    try {
      const updatedQuotation = await quotationService.update(id, payload);
      return updatedQuotation;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update quotation';
      return rejectWithValue(message);
    }
  }
);

export const deleteQuotation = createAsyncThunk(
  'quotation/deleteQuotation',
  async (id: number, { rejectWithValue }) => {
    try {
      await quotationService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete quotation',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const submitQuotation = createAsyncThunk(
  'quotation/submitQuotation',
  async (id: number, { rejectWithValue }) => {
    try {
      await quotationService.submit(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to submit quotation',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const bulkSubmitQuotations = createAsyncThunk(
  'quotation/bulkSubmitQuotations',
  async (ids: number[], { rejectWithValue }) => {
    try {
      const response = await quotationService.bulkSubmit(ids);
      return response; // Return full response: { results: [...] }
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to bulk submit quotations',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const partialProceedQuotation = createAsyncThunk(
  'quotation/partialProceedQuotation',
  async (id: number, { rejectWithValue }) => {
    try {
      await quotationService.partialProceed(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to partial proceed quotation',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const bulkPartialProceedQuotations = createAsyncThunk(
  'quotation/bulkPartialProceedQuotations',
  async (ids: number[], { rejectWithValue }) => {
    try {
      const response = await quotationService.bulkPartialProceed(ids);
      return response; // Return full response: { code, status, message, data: [...] }
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to bulk partial proceed quotations',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const bulkReadyToSyncQuotations = createAsyncThunk(
  'quotation/bulkReadyToSyncQuotations',
  async (ids: number[], { rejectWithValue }) => {
    try {
      const response = await quotationService.bulkReadyToSync(ids);
      return response; // Return full response: { code, status, message, data: [...] }
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to bulk ready to sync quotations',
      };
      return rejectWithValue(errResponse);
    }
  }
);
// =======================================
// 🔹 Slice Definition
// =======================================

const quotationSlice = createSlice({
  name: 'quotation',
  initialState,
  reducers: {
    clearSelectedQuotation: (state) => {
      state.selectedQuotation = null;
    },
    clearQuotationError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all quotations
    builder
      .addCase(fetchQuotations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuotations.fulfilled, (state, action) => {
        state.loading = false;
        state.quotations = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchQuotations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch quotation by name
    builder
      .addCase(fetchQuotationByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuotationByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedQuotation = action.payload;
      })
      .addCase(fetchQuotationByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create quotation
    builder
      .addCase(createQuotation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createQuotation.fulfilled, (state, action) => {
        state.loading = false;
        state.quotations.push(action.payload);
      })
      .addCase(createQuotation.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create quotation';
        } else {
          state.error = (action.payload as string) || 'Failed to create quotation';
        }
      });

    // Update quotation
    builder
      .addCase(updateQuotation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateQuotation.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedQuotation = action.payload;

        const index = state.quotations.findIndex((q) => q.name === action.payload.name);
        if (index !== -1) {
          state.quotations[index] = action.payload;
        }
      })
      .addCase(updateQuotation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete quotation
    builder
      .addCase(deleteQuotation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteQuotation.fulfilled, (state, action) => {
        state.loading = false;
        state.quotations = state.quotations.filter((q) => q.id !== action.payload);
      })
      .addCase(deleteQuotation.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete quotation';
        } else {
          state.error = (action.payload as string) || 'Failed to delete quotation';
        }
      });

    // Submit quotation
    builder
      .addCase(submitQuotation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitQuotation.fulfilled, (state, action) => {
        state.loading = false;
        // Optionally remove from list or update status
        const index = state.quotations.findIndex((q) => q.id === action.payload);
        if (index !== -1) {
          // You can update the status or remove it based on your logic
          state.quotations.splice(index, 1);
        }
      })
      .addCase(submitQuotation.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to submit quotation';
        } else {
          state.error = (action.payload as string) || 'Failed to submit quotation';
        }
      });

    // Bulk submit quotations
    builder
      .addCase(bulkSubmitQuotations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bulkSubmitQuotations.fulfilled, (state, action) => {
        state.loading = false;
        // Don't filter here - let the component handle refresh
        // Response: { results: [{ id, status, error? }] }
      })
      .addCase(bulkSubmitQuotations.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to bulk submit quotations';
        } else {
          state.error = (action.payload as string) || 'Failed to bulk submit quotations';
        }
      });

    // Partial proceed quotation
    builder
      .addCase(partialProceedQuotation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(partialProceedQuotation.fulfilled, (state, action) => {
        state.loading = false;
        // Optionally update the quotation status
        const index = state.quotations.findIndex((q) => q.id === action.payload);
        if (index !== -1) {
          // Update status or handle as needed
          // state.quotations[index].status = 'partial_proceed';
        }
      })
      .addCase(partialProceedQuotation.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to partial proceed quotation';
        } else {
          state.error = (action.payload as string) || 'Failed to partial proceed quotation';
        }
      });

    // Bulk partial proceed quotations
    builder
      .addCase(bulkPartialProceedQuotations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bulkPartialProceedQuotations.fulfilled, (state, action) => {
        state.loading = false;
        // Don't modify here - let the component handle refresh
        // Response: { code, status, message, data: [{ id, status, error? }] }
      })
      .addCase(bulkPartialProceedQuotations.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to bulk partial proceed quotations';
        } else {
          state.error = (action.payload as string) || 'Failed to bulk partial proceed quotations';
        }
      });

       builder
      .addCase(bulkReadyToSyncQuotations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bulkReadyToSyncQuotations.fulfilled, (state, action) => {
        state.loading = false;
        // Don't modify here - let the component handle refresh
        // Response: { code, status, message, data: [{ id, status, sync_status }] }
      })
      .addCase(bulkReadyToSyncQuotations.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to bulk ready to sync quotations';
        } else {
          state.error = (action.payload as string) || 'Failed to bulk ready to sync quotations';
        }
      });
  },
});

export const { clearSelectedQuotation, clearQuotationError } = quotationSlice.actions;
export default quotationSlice.reducer;