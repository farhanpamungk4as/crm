// store/slices/priceListSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { priceListService } from '../../services/priceListService';
import type {
  PriceList,
  PriceListResponse,
  FetchPriceListParams,
  PriceListRequest,
} from '../../types/priceList';

interface PriceListState {
  priceLists: PriceList[];
  selectedPriceList: PriceList | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: PriceListState = {
  priceLists: [],
  selectedPriceList: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchPriceLists = createAsyncThunk(
  'priceList/fetchPriceLists',
  async (params: FetchPriceListParams = {}, { rejectWithValue }) => {
    try {
      const response = await priceListService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch price lists');
    }
  }
);

export const fetchPriceListByName = createAsyncThunk(
  'priceList/fetchPriceListByName',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await priceListService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch price list');
    }
  }
);

export const createPriceList = createAsyncThunk(
  'priceList/createPriceList',
  async (payload: Partial<PriceListRequest>, { rejectWithValue }) => {
    try {
      const createdPriceList = await priceListService.create(payload);
      return createdPriceList;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create price list',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updatePriceList = createAsyncThunk(
  'priceList/updatePriceList',
  async (
    { name, payload }: { name: string; payload: Partial<PriceList> },
    { rejectWithValue }
  ) => {
    try {
      const updatedPriceList = await priceListService.update(name, payload);
      return updatedPriceList;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update price list';
      return rejectWithValue(message);
    }
  }
);

export const deletePriceList = createAsyncThunk(
  'priceList/deletePriceList',
  async (name: string, { rejectWithValue }) => {
    try {
      await priceListService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete price list',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const priceListSlice = createSlice({
  name: 'priceList',
  initialState,
  reducers: {
    clearSelectedPriceList: (state) => {
      state.selectedPriceList = null;
    },
    clearPriceListError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all price lists
    builder
      .addCase(fetchPriceLists.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPriceLists.fulfilled, (state, action) => {
        state.loading = false;
        state.priceLists = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPriceLists.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch price list by name
    builder
      .addCase(fetchPriceListByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPriceListByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPriceList = action.payload;
      })
      .addCase(fetchPriceListByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create price list
    builder
      .addCase(createPriceList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPriceList.fulfilled, (state, action) => {
        state.loading = false;
        state.priceLists.push(action.payload);
      })
      .addCase(createPriceList.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create price list';
        } else {
          state.error = (action.payload as string) || 'Failed to create price list';
        }
      });

    // Update price list
    builder
      .addCase(updatePriceList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePriceList.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPriceList = action.payload;

        const index = state.priceLists.findIndex((pl) => pl.name === action.payload.name);
        if (index !== -1) {
          state.priceLists[index] = action.payload;
        }
      })
      .addCase(updatePriceList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete price list
    builder
      .addCase(deletePriceList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePriceList.fulfilled, (state, action) => {
        state.loading = false;
        state.priceLists = state.priceLists.filter((pl) => pl.name !== action.payload);
      })
      .addCase(deletePriceList.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete price list';
        } else {
          state.error = (action.payload as string) || 'Failed to delete price list';
        }
      });
  },
});

export const { clearSelectedPriceList, clearPriceListError } = priceListSlice.actions;
export default priceListSlice.reducer;