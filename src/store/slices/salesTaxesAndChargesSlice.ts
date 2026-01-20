// store/slices/salesTaxesAndChargesSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { salesTaxesAndChargesService } from '../../services/salesTaxesAndChargesService';
import type {
  SalesTaxesAndCharges,
  SalesTaxesAndChargesResponse,
  FetchSalesTaxesAndChargesParams,
  SalesTaxesAndChargesRequest,
} from '../../types/salesTaxesAndCharges';

interface SalesTaxesAndChargesState {
  salesTaxesAndCharges: SalesTaxesAndCharges[];
  selectedSalesTaxesAndCharges: SalesTaxesAndCharges | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: SalesTaxesAndChargesState = {
  salesTaxesAndCharges: [],
  selectedSalesTaxesAndCharges: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchSalesTaxesAndCharges = createAsyncThunk(
  'salesTaxesAndCharges/fetchSalesTaxesAndCharges',
  async (params: FetchSalesTaxesAndChargesParams = {}, { rejectWithValue }) => {
    try {
      const response = await salesTaxesAndChargesService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch sales taxes and charges'
      );
    }
  }
);

export const fetchSalesTaxesAndChargesByName = createAsyncThunk(
  'salesTaxesAndCharges/fetchSalesTaxesAndChargesByName',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await salesTaxesAndChargesService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch sales taxes and charges'
      );
    }
  }
);

export const createSalesTaxesAndCharges = createAsyncThunk(
  'salesTaxesAndCharges/createSalesTaxesAndCharges',
  async (payload: Partial<SalesTaxesAndChargesRequest>, { rejectWithValue }) => {
    try {
      const createdSalesTaxesAndCharges = await salesTaxesAndChargesService.create(payload);
      return createdSalesTaxesAndCharges;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create sales taxes and charges',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateSalesTaxesAndCharges = createAsyncThunk(
  'salesTaxesAndCharges/updateSalesTaxesAndCharges',
  async (
    { name, payload }: { name: string; payload: Partial<SalesTaxesAndCharges> },
    { rejectWithValue }
  ) => {
    try {
      const updatedSalesTaxesAndCharges = await salesTaxesAndChargesService.update(name, payload);
      return updatedSalesTaxesAndCharges;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update sales taxes and charges';
      return rejectWithValue(message);
    }
  }
);

export const deleteSalesTaxesAndCharges = createAsyncThunk(
  'salesTaxesAndCharges/deleteSalesTaxesAndCharges',
  async (name: string, { rejectWithValue }) => {
    try {
      await salesTaxesAndChargesService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete sales taxes and charges',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const salesTaxesAndChargesSlice = createSlice({
  name: 'salesTaxesAndCharges',
  initialState,
  reducers: {
    clearSelectedSalesTaxesAndCharges: (state) => {
      state.selectedSalesTaxesAndCharges = null;
    },
    clearSalesTaxesAndChargesError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all sales taxes and charges
    builder
      .addCase(fetchSalesTaxesAndCharges.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesTaxesAndCharges.fulfilled, (state, action) => {
        state.loading = false;
        state.salesTaxesAndCharges = action.payload.data;
        state.pagination = {
          limit: action.payload.limit,
          page: action.payload.page,
          total: action.payload.total,
          total_pages: action.payload.total_pages,
        };
      })
      .addCase(fetchSalesTaxesAndCharges.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch sales taxes and charges by name
    builder
      .addCase(fetchSalesTaxesAndChargesByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesTaxesAndChargesByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedSalesTaxesAndCharges = action.payload;
      })
      .addCase(fetchSalesTaxesAndChargesByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create sales taxes and charges
    builder
      .addCase(createSalesTaxesAndCharges.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSalesTaxesAndCharges.fulfilled, (state, action) => {
        state.loading = false;
        state.salesTaxesAndCharges.push(action.payload);
      })
      .addCase(createSalesTaxesAndCharges.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to create sales taxes and charges';
        } else {
          state.error = (action.payload as string) || 'Failed to create sales taxes and charges';
        }
      });

    // Update sales taxes and charges
    builder
      .addCase(updateSalesTaxesAndCharges.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSalesTaxesAndCharges.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedSalesTaxesAndCharges = action.payload;

        const index = state.salesTaxesAndCharges.findIndex(
          (stac) => stac.name === action.payload.name
        );
        if (index !== -1) {
          state.salesTaxesAndCharges[index] = action.payload;
        }
      })
      .addCase(updateSalesTaxesAndCharges.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete sales taxes and charges
    builder
      .addCase(deleteSalesTaxesAndCharges.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSalesTaxesAndCharges.fulfilled, (state, action) => {
        state.loading = false;
        state.salesTaxesAndCharges = state.salesTaxesAndCharges.filter(
          (stac) => stac.name !== action.payload
        );
      })
      .addCase(deleteSalesTaxesAndCharges.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to delete sales taxes and charges';
        } else {
          state.error = (action.payload as string) || 'Failed to delete sales taxes and charges';
        }
      });
  },
});

export const { clearSelectedSalesTaxesAndCharges, clearSalesTaxesAndChargesError } =
  salesTaxesAndChargesSlice.actions;
export default salesTaxesAndChargesSlice.reducer;