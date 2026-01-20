// store/slices/stockTakeSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { stockTakeService } from '../../services/stockTakeService';
import type {
  StockTake,
  StockTakeResponse,
  FetchStockTakeParams,
  StockTakeRequest,
} from '../../types/stockTake';

interface StockTakeState {
  stockTakes: StockTake[];
  selectedStockTake: StockTake | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: StockTakeState = {
  stockTakes: [],
  selectedStockTake: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchStockTakes = createAsyncThunk(
  'stockTake/fetchStockTakes',
  async (params: FetchStockTakeParams = {}, { rejectWithValue }) => {
    try {
      const response = await stockTakeService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch Stock Takes');
    }
  }
);

// Get by ID/name
export const fetchStockTakeById = createAsyncThunk(
  'stockTake/fetchStockTakeById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await stockTakeService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch Stock Take');
    }
  }
);

// Create
export const createStockTake = createAsyncThunk(
  'stockTake/createStockTake',
  async (payload: Partial<StockTakeRequest>, { rejectWithValue }) => {
    try {
      const createdStockTake = await stockTakeService.create(payload);
      return createdStockTake;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create Stock Take',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const stockTakeSlice = createSlice({
  name: 'stockTake',
  initialState,
  reducers: {
    clearSelectedStockTake: (state) => {
      state.selectedStockTake = null;
    },
    clearStockTakeError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchStockTakes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockTakes.fulfilled, (state, action) => {
        state.loading = false;
        state.stockTakes = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchStockTakes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchStockTakeById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockTakeById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedStockTake = action.payload;
      })
      .addCase(fetchStockTakeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createStockTake.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createStockTake.fulfilled, (state, action) => {
        state.loading = false;
        state.stockTakes.unshift(action.payload); // Add to beginning of array
      })
      .addCase(createStockTake.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create Stock Take';
        } else {
          state.error = (action.payload as string) || 'Failed to create Stock Take';
        }
      });
  },
});

export const { clearSelectedStockTake, clearStockTakeError } = stockTakeSlice.actions;
export default stockTakeSlice.reducer;