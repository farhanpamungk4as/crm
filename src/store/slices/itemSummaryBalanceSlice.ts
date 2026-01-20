// store/slices/itemSummaryBalanceSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { itemSummaryBalanceService } from '../../services/itemSummaryBalanceService';
import type {
  ItemSummaryBalance,
  ItemSummaryBalanceResponse,
  FetchItemSummaryBalanceParams,
  ItemSummaryBalanceRequest,
} from '../../types/itemSummaryBalance';

interface ItemSummaryBalanceState {
  itemSummaryBalances: ItemSummaryBalance[];
  selectedItemSummaryBalance: ItemSummaryBalance | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: ItemSummaryBalanceState = {
  itemSummaryBalances: [],
  selectedItemSummaryBalance: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchItemSummaryBalances = createAsyncThunk(
  'itemSummaryBalance/fetchItemSummaryBalances',
  async (params: FetchItemSummaryBalanceParams = {}, { rejectWithValue }) => {
    try {
      const response = await itemSummaryBalanceService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Item Summary Balances'
      );
    }
  }
);

// Get by ID
export const fetchItemSummaryBalanceById = createAsyncThunk(
  'itemSummaryBalance/fetchItemSummaryBalanceById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await itemSummaryBalanceService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Item Summary Balance'
      );
    }
  }
);

// Create
export const createItemSummaryBalance = createAsyncThunk(
  'itemSummaryBalance/createItemSummaryBalance',
  async (payload: Partial<ItemSummaryBalanceRequest>, { rejectWithValue }) => {
    try {
      const createdItemSummaryBalance = await itemSummaryBalanceService.create(payload);
      return createdItemSummaryBalance;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create Item Summary Balance',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updateItemSummaryBalance = createAsyncThunk(
  'itemSummaryBalance/updateItemSummaryBalance',
  async (
    { id, payload }: { id: string; payload: Partial<ItemSummaryBalance> },
    { rejectWithValue }
  ) => {
    try {
      const updatedItemSummaryBalance = await itemSummaryBalanceService.update(
        id,
        payload
      );
      return updatedItemSummaryBalance;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update Item Summary Balance';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deleteItemSummaryBalance = createAsyncThunk(
  'itemSummaryBalance/deleteItemSummaryBalance',
  async (id: string, { rejectWithValue }) => {
    try {
      await itemSummaryBalanceService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete Item Summary Balance',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const itemSummaryBalanceSlice = createSlice({
  name: 'itemSummaryBalance',
  initialState,
  reducers: {
    clearSelectedItemSummaryBalance: (state) => {
      state.selectedItemSummaryBalance = null;
    },
    clearItemSummaryBalanceError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchItemSummaryBalances.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItemSummaryBalances.fulfilled, (state, action) => {
        state.loading = false;
        state.itemSummaryBalances = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchItemSummaryBalances.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchItemSummaryBalanceById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItemSummaryBalanceById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedItemSummaryBalance = action.payload;
      })
      .addCase(fetchItemSummaryBalanceById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createItemSummaryBalance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createItemSummaryBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.itemSummaryBalances.push(action.payload);
      })
      .addCase(createItemSummaryBalance.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to create Item Summary Balance';
        } else {
          state.error =
            (action.payload as string) || 'Failed to create Item Summary Balance';
        }
      });

    // Update by ID
    builder
      .addCase(updateItemSummaryBalance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateItemSummaryBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedItemSummaryBalance = action.payload;

        const index = state.itemSummaryBalances.findIndex(
          (isb) => isb.id === action.payload.id
        );
        if (index !== -1) {
          state.itemSummaryBalances[index] = action.payload;
        }
      })
      .addCase(updateItemSummaryBalance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deleteItemSummaryBalance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteItemSummaryBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.itemSummaryBalances = state.itemSummaryBalances.filter(
          (isb: any) => isb.id !== parseInt(action.payload)
        );
      })
      .addCase(deleteItemSummaryBalance.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to delete Item Summary Balance';
        } else {
          state.error =
            (action.payload as string) || 'Failed to delete Item Summary Balance';
        }
      });
  },
});

export const { clearSelectedItemSummaryBalance, clearItemSummaryBalanceError } =
  itemSummaryBalanceSlice.actions;
export default itemSummaryBalanceSlice.reducer;