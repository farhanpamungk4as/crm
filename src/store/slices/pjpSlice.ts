// store/slices/pjpSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { pjpService } from '../../services/pjpService';
import type {
  PJP,
  PJPResponse,
  FetchPJPParams,
  PJPRequest,
} from '../../types/pjp';

interface PJPState {
  pjps: PJP[];
  selectedPJP: PJP | null;
  pagination: {
    limit: number;
    offset: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: PJPState = {
  pjps: [],
  selectedPJP: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchPJPs = createAsyncThunk(
  'pjp/fetchPJPs',
  async (params: FetchPJPParams = {}, { rejectWithValue }) => {
    try {
      const response = await pjpService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch PJPs');
    }
  }
);

// Get by ID (formerly by name)
export const fetchPJPById = createAsyncThunk(
  'pjp/fetchPJPById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await pjpService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch PJP');
    }
  }
);

// Create
export const createPJP = createAsyncThunk(
  'pjp/createPJP',
  async (payload: Partial<PJPRequest>, { rejectWithValue }) => {
    try {
      const createdPJP = await pjpService.create(payload);
      return createdPJP;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create PJP',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updatePJP = createAsyncThunk(
  'pjp/updatePJP',
  async (
    { id, payload }: { id: string; payload: Partial<PJP> },
    { rejectWithValue }
  ) => {
    try {
      const updatedPJP = await pjpService.update(id, payload);
      return updatedPJP;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update PJP';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deletePJP = createAsyncThunk(
  'pjp/deletePJP',
  async (id: number, { rejectWithValue }) => {
    try {
      await pjpService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete PJP',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const submitPJP = createAsyncThunk(
  'pjp/submitPJP',
  async (id: number, { rejectWithValue }) => {
    try {
      await pjpService.submit(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to submit PJP',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const bulkSubmitPJPs = createAsyncThunk(
  'pjp/bulkSubmitPJPs',
  async (ids: number[], { rejectWithValue }) => {
    try {
      const response = await pjpService.bulkSubmit(ids);
      return response;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to bulk submit PJPs',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const pjpSlice = createSlice({
  name: 'pjp',
  initialState,
  reducers: {
    clearSelectedPJP: (state) => {
      state.selectedPJP = null;
    },
    clearPJPError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchPJPs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPJPs.fulfilled, (state, action) => {
        state.loading = false;
        state.pjps = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPJPs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchPJPById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPJPById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPJP = action.payload;
      })
      .addCase(fetchPJPById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createPJP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPJP.fulfilled, (state, action) => {
        state.loading = false;
        state.pjps.push(action.payload);
      })
      .addCase(createPJP.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create PJP';
        } else {
          state.error = (action.payload as string) || 'Failed to create PJP';
        }
      });

    // Update by ID
    builder
      .addCase(updatePJP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePJP.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPJP = action.payload;

        const index = state.pjps.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.pjps[index] = action.payload;
        }
      })
      .addCase(updatePJP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deletePJP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePJP.fulfilled, (state, action) => {
        state.loading = false;
        state.pjps = state.pjps.filter((p: any) => p.id !== action.payload);
      })
      .addCase(deletePJP.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete PJP';
        } else {
          state.error = (action.payload as string) || 'Failed to delete PJP';
        }
      });

      builder
      .addCase(submitPJP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitPJP.fulfilled, (state, action) => {
        state.loading = false;
        // Update status PJP di list jika diperlukan
        const index = state.pjps.findIndex((p) => p.id === action.payload);
        if (index !== -1) {
          // Asumsikan setelah submit, status berubah
          state.pjps[index] = {
            ...state.pjps[index],
            // Update field yang relevan, misal:
            // appending_status: 'submitted' 
          };
        }
        // Update selectedPJP jika sedang dipilih
        if (state.selectedPJP?.id === action.payload) {
          state.selectedPJP = {
            ...state.selectedPJP,
            // appending_status: 'submitted'
          };
        }
      })
      .addCase(submitPJP.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to submit PJP';
        } else {
          state.error = (action.payload as string) || 'Failed to submit PJP';
        }
      });

      builder
      .addCase(bulkSubmitPJPs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bulkSubmitPJPs.fulfilled, (state, action) => {
        state.loading = false;
        // Update status PJPs yang berhasil di-submit
        const successIds = action.payload.results
          .filter(r => r.status === 'success')
          .map(r => r.id);
        
        state.pjps = state.pjps.map((pjp) => {
          if (successIds.includes(pjp.id!)) {
            return {
              ...pjp,
              // Update field yang relevan setelah submit berhasil
              // Sesuaikan dengan response backend Anda
              appending_status: 'Submitted', // atau status lain yang sesuai
            };
          }
          return pjp;
        });
      })
      .addCase(bulkSubmitPJPs.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to bulk submit PJPs';
        } else {
          state.error = (action.payload as string) || 'Failed to bulk submit PJPs';
        }
      });
  },
});

export const { clearSelectedPJP, clearPJPError } = pjpSlice.actions;
export default pjpSlice.reducer;
