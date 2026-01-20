// store/slices/eCashSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { eCashService } from '../../services/eCashService';
import type {
  ECash,
  ECashResponse,
  FetchECashParams,
  ECashRequest,
  ECashUpdateRequest,
} from '../../types/eCash';

interface ECashState {
  eCashes: ECash[];
  selectedECash: ECash | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: ECashState = {
  eCashes: [],
  selectedECash: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchECashes = createAsyncThunk(
  'eCash/fetchECashes',
  async (params: FetchECashParams = {}, { rejectWithValue }) => {
    try {
      const response = await eCashService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch e-cashes');
    }
  }
);

export const fetchECashByName = createAsyncThunk(
  'eCash/fetchECashByName',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await eCashService.getByName(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch e-cash');
    }
  }
);

export const cancelECash = createAsyncThunk(
  'eCash/cancelECash',
  async (id: number, { rejectWithValue }) => {
    try {
      const cancelledECash = await eCashService.cancel(id);
      return cancelledECash;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to cancel e-cash',
      };
      return rejectWithValue(errResponse);
    }
  }
);


export const createECash = createAsyncThunk(
  'eCash/createECash',
  async (payload: Partial<ECashRequest>, { rejectWithValue }) => {
    try {
      const createdECash = await eCashService.create(payload);
      return createdECash;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create e-cash',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateECash = createAsyncThunk(
  'eCash/updateECash',
  async (
    { id, payload }: { id: number; payload: Partial<ECashUpdateRequest> },
    { rejectWithValue }
  ) => {
    try {
      const updatedECash = await eCashService.update(id, payload);
      return updatedECash;
    } catch (error: any) {
      const message =
        error?.response?.data || error?.message || 'Failed to update e-cash';
      return rejectWithValue(message);
    }
  }
);

export const deleteECash = createAsyncThunk(
  'eCash/deleteECash',
  async (id: number, { rejectWithValue }) => {
    try {
      await eCashService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete e-cash',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Tambahkan setelah deleteECash thunk (sekitar baris 95)
export const submitECash = createAsyncThunk(
  'eCash/submitECash',
  async (id: number, { rejectWithValue }) => {
    try {
      const submittedECash = await eCashService.submit(id);
      return submittedECash;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to submit e-cash',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const eCashSlice = createSlice({
  name: 'eCash',
  initialState,
  reducers: {
    clearSelectedECash: (state) => {
      state.selectedECash = null;
    },
    clearECashError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all e-cashes
    builder
      .addCase(fetchECashes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchECashes.fulfilled, (state, action) => {
        state.loading = false;
        state.eCashes = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchECashes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch e-cash by name
    builder
      .addCase(fetchECashByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchECashByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedECash = action.payload;
      })
      .addCase(fetchECashByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create e-cash
    builder
      .addCase(createECash.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createECash.fulfilled, (state, action) => {
        state.loading = false;
        state.eCashes.push(action.payload);
      })
      .addCase(createECash.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create e-cash';
        } else {
          state.error = (action.payload as string) || 'Failed to create e-cash';
        }
      });

    // Update e-cash
    builder
      .addCase(updateECash.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateECash.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedECash = action.payload;

        const index = state.eCashes.findIndex((e) => e.name === action.payload.name);
        if (index !== -1) {
          state.eCashes[index] = action.payload;
        }
      })
      .addCase(updateECash.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete e-cash
    builder
      .addCase(deleteECash.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteECash.fulfilled, (state, action) => {
        state.loading = false;
        state.eCashes = state.eCashes.filter((e) => e.id !== action.payload);
      })
      .addCase(deleteECash.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete e-cash';
        } else {
          state.error = (action.payload as string) || 'Failed to delete e-cash';
        }
      });



      // Submit e-cash
    builder
      .addCase(submitECash.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitECash.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedECash = action.payload;

        const index = state.eCashes.findIndex((e) => e.id === action.payload.id);
        if (index !== -1) {
          state.eCashes[index] = action.payload;
        }
      })
      .addCase(submitECash.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to submit e-cash';
        } else {
          state.error = (action.payload as string) || 'Failed to submit e-cash';
        }
      });

      builder
      .addCase(cancelECash.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelECash.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedECash = action.payload;

        const index = state.eCashes.findIndex((e) => e.id === action.payload.id);
        if (index !== -1) {
          state.eCashes[index] = action.payload;
        }
      })
      .addCase(cancelECash.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to cancel e-cash';
        } else {
          state.error = (action.payload as string) || 'Failed to cancel e-cash';
        }
      });
  },
});

export const { clearSelectedECash, clearECashError } = eCashSlice.actions;
export default eCashSlice.reducer;