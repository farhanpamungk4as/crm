import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { divisionService } from '../../services/divisionService';
import type { Division, DivisionResponse, FetchDivisionsParams, DivisionRequest } from '../../types/division';

interface DivisionState {
  divisions: Division[];
  selectedDivision: Division | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: DivisionState = {
  divisions: [],
  selectedDivision: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchDivisions = createAsyncThunk<
  DivisionResponse,
  FetchDivisionsParams | undefined
>(
  'division/fetchDivisions',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await divisionService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch division');
    }
  }
);

export const fetchDivisionByName = createAsyncThunk<Division, string>(
  'division/fetchDivisionByName',
  async (name, { rejectWithValue }) => {
    try {
      const response = await divisionService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch division');
    }
  }
);

export const createDivision = createAsyncThunk<
  Division,
  Partial<DivisionRequest>,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'division/createDivision',
  async (payload, { rejectWithValue }) => {
    try {
      const createdDivision = await divisionService.create(payload);
      return createdDivision;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create division',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateDivision = createAsyncThunk<
  Division,
  { name: string; payload: Partial<Division> },
  { rejectValue: string }
>(
  'division/updateDivision',
  async ({ name, payload }, { rejectWithValue }) => {
    try {
      const updatedDivision = await divisionService.update(name, payload);
      return updatedDivision;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update division';
      return rejectWithValue(message);
    }
  }
);

export const deleteDivision = createAsyncThunk<
  string,
  string,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'division/deletedivision',
  async (name, { rejectWithValue }) => {
    try {
      await divisionService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete division',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const divisionSlice = createSlice({
  name: 'division',
  initialState,
  reducers: {
    clearSelectedDivision: (state) => {
      state.selectedDivision = null;
    },
    clearDivisionError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all divisions
    builder
      .addCase(fetchDivisions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDivisions.fulfilled, (state, action: PayloadAction<DivisionResponse>) => {
        state.loading = false;
        state.divisions = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchDivisions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch division by name
    builder
      .addCase(fetchDivisionByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDivisionByName.fulfilled, (state, action: PayloadAction<Division>) => {
        state.loading = false;
        state.selectedDivision = action.payload;
      })
      .addCase(fetchDivisionByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update division
    builder
      .addCase(updateDivision.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDivision.fulfilled, (state, action: PayloadAction<Division>) => {
        state.loading = false;
        state.selectedDivision = action.payload;

        const index = state.divisions.findIndex(d => d.name === action.payload.name);
        if (index !== -1) {
          state.divisions[index] = action.payload;
        }
      })
      .addCase(updateDivision.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create division
    builder
      .addCase(createDivision.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDivision.fulfilled, (state, action: PayloadAction<Division>) => {
        state.loading = false;
        state.divisions.push(action.payload);
      })
      .addCase(createDivision.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create division';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to create division';
        }
      });

    // Delete division
    builder
      .addCase(deleteDivision.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDivision.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.divisions = state.divisions.filter((b) => b.name !== action.payload);
      })
      .addCase(deleteDivision.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete division';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to delete division';
        }
      });
  },
});

export const { clearSelectedDivision, clearDivisionError } = divisionSlice.actions;
export default divisionSlice.reducer;