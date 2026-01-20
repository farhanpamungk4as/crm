// store/slices/itemPriceSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { itemPriceService } from '../../services/itemPriceService';
import type {
  ItemPrice,
  ItemPriceResponse,
  FetchItemPriceParams,
  ItemPriceRequest,
} from '../../types/itemPrice';

interface ItemPriceState {
  itemPrices: ItemPrice[];
  selectedItemPrice: ItemPrice | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
  rateLoading: boolean; // Loading state khusus untuk get rate
}

const initialState: ItemPriceState = {
  itemPrices: [],
  selectedItemPrice: null,
  pagination: null,
  loading: false,
  error: null,
  rateLoading: false,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchItemPrices = createAsyncThunk(
  'itemPrice/fetchItemPrices',
  async (params: FetchItemPriceParams = {}, { rejectWithValue }) => {
    try {
      const response = await itemPriceService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch item prices');
    }
  }
);

export const fetchItemPriceByName = createAsyncThunk(
  'itemPrice/fetchItemPriceByName',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await itemPriceService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch item price');
    }
  }
);

// 🆕 GET RATE THUNK - untuk auto-fill price list rate
// 🆕 GET RATE THUNK - untuk auto-fill price list rate
export const getItemPriceRate = createAsyncThunk(
  'itemPrice/getItemPriceRate',
  async (
    params: {
      price_list: string;
      item_ref: string;
      uom: string;
      as_of?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await itemPriceService.getRate(params);
      return response;
    } catch (error: any) {
      // ✅ PERBAIKAN: Extract error yang lebih detail
      const backendError = error.response?.data;
      
      if (backendError) {
        // Jika backend mengembalikan struktur error yang jelas
        return rejectWithValue({
          code: backendError.code || error.response?.status,
          status: backendError.status || 'error',
          message: backendError.message || 'Failed to get item price rate',
          error: backendError.error || error.message,
        });
      }
      
      // Fallback jika tidak ada response data
      return rejectWithValue({
        code: error.response?.status || 500,
        status: 'error',
        message: error.message || 'Failed to get item price rate',
        error: error.message || 'Unknown error occurred',
      });
    }
  }
);

export const createItemPrice = createAsyncThunk(
  'itemPrice/createItemPrice',
  async (payload: Partial<ItemPriceRequest>, { rejectWithValue }) => {
    try {
      const createdItemPrice = await itemPriceService.create(payload);
      return createdItemPrice;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create item price',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateItemPrice = createAsyncThunk(
  'itemPrice/updateItemPrice',
  async (
    { name, payload }: { name: string; payload: Partial<ItemPrice> },
    { rejectWithValue }
  ) => {
    try {
      const updatedItemPrice = await itemPriceService.update(name, payload);
      return updatedItemPrice;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update item price';
      return rejectWithValue(message);
    }
  }
);

export const deleteItemPrice = createAsyncThunk(
  'itemPrice/deleteItemPrice',
  async (name: string, { rejectWithValue }) => {
    try {
      await itemPriceService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete item price',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const itemPriceSlice = createSlice({
  name: 'itemPrice',
  initialState,
  reducers: {
    clearSelectedItemPrice: (state) => {
      state.selectedItemPrice = null;
    },
    clearItemPriceError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all item prices
    builder
      .addCase(fetchItemPrices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItemPrices.fulfilled, (state, action) => {
        state.loading = false;
        state.itemPrices = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchItemPrices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch item price by name
    builder
      .addCase(fetchItemPriceByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItemPriceByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedItemPrice = action.payload;
      })
      .addCase(fetchItemPriceByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // 🆕 Get item price rate
    // 🆕 Get item price rate
builder
  .addCase(getItemPriceRate.pending, (state) => {
    state.rateLoading = true;
    state.error = null;
  })
  .addCase(getItemPriceRate.fulfilled, (state) => {
    state.rateLoading = false;
    state.error = null; // ✅ Clear error on success
  })
  .addCase(getItemPriceRate.rejected, (state, action) => {
    state.rateLoading = false;
    
    // ✅ PERBAIKAN: Handle error object dengan benar
    if (action.payload && typeof action.payload === 'object') {
      const payload = action.payload as { 
        message?: string; 
        error?: string;
        code?: number;
        status?: string;
      };
      
      // Prioritas: error > message > default
      state.error = payload.error || payload.message || 'Failed to get item price rate';
    } else {
      state.error = (action.payload as string) || 'Failed to get item price rate';
    }
  });

    // Create item price
    builder
      .addCase(createItemPrice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createItemPrice.fulfilled, (state, action) => {
        state.loading = false;
        state.itemPrices.push(action.payload);
      })
      .addCase(createItemPrice.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create item price';
        } else {
          state.error = (action.payload as string) || 'Failed to create item price';
        }
      });

    // Update item price
    builder
      .addCase(updateItemPrice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateItemPrice.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedItemPrice = action.payload;

        const index = state.itemPrices.findIndex((ip) => ip.name === action.payload.name);
        if (index !== -1) {
          state.itemPrices[index] = action.payload;
        }
      })
      .addCase(updateItemPrice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete item price
    builder
      .addCase(deleteItemPrice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteItemPrice.fulfilled, (state, action) => {
        state.loading = false;
        state.itemPrices = state.itemPrices.filter((ip) => ip.name !== action.payload);
      })
      .addCase(deleteItemPrice.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete item price';
        } else {
          state.error = (action.payload as string) || 'Failed to delete item price';
        }
      });
  },
});

export const { clearSelectedItemPrice, clearItemPriceError } = itemPriceSlice.actions;
export default itemPriceSlice.reducer;