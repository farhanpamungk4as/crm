// store/slices/salesInvoiceSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { salesInvoiceService } from '../../services/salesInvoiceService';
import type {
  SalesInvoice,
  SalesInvoiceResponse,
  FetchSalesInvoiceParams,
  SalesInvoiceRequest,
} from '../../types/salesInvoice';

interface SalesInvoiceState {
  salesInvoices: SalesInvoice[];
  selectedSalesInvoice: SalesInvoice | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: SalesInvoiceState = {
  salesInvoices: [],
  selectedSalesInvoice: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchSalesInvoices = createAsyncThunk(
  'salesInvoice/fetchSalesInvoices',
  async (params: FetchSalesInvoiceParams = {}, { rejectWithValue }) => {
    try {
      const response = await salesInvoiceService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales invoices');
    }
  }
);

export const fetchSalesInvoiceByName = createAsyncThunk(
  'salesInvoice/fetchSalesInvoiceByName',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await salesInvoiceService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales invoice');
    }
  }
);

export const createSalesInvoice = createAsyncThunk(
  'salesInvoice/createSalesInvoice',
  async (payload: Partial<SalesInvoiceRequest>, { rejectWithValue }) => {
    try {
      const createdSalesInvoice = await salesInvoiceService.create(payload);
      return createdSalesInvoice;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create sales invoice',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateSalesInvoice = createAsyncThunk(
  'salesInvoice/updateSalesInvoice',
  async (
    { name, payload }: { name: string; payload: Partial<SalesInvoice> },
    { rejectWithValue }
  ) => {
    try {
      const updatedSalesInvoice = await salesInvoiceService.update(name, payload);
      return updatedSalesInvoice;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update sales invoice';
      return rejectWithValue(message);
    }
  }
);

export const deleteSalesInvoice = createAsyncThunk(
  'salesInvoice/deleteSalesInvoice',
  async (name: string, { rejectWithValue }) => {
    try {
      await salesInvoiceService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete sales invoice',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const salesInvoiceSlice = createSlice({
  name: 'salesInvoice',
  initialState,
  reducers: {
    clearSelectedSalesInvoice: (state) => {
      state.selectedSalesInvoice = null;
    },
    clearSalesInvoiceError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all sales invoices
    builder
      .addCase(fetchSalesInvoices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.salesInvoices = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchSalesInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch sales invoice by name
    builder
      .addCase(fetchSalesInvoiceByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesInvoiceByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedSalesInvoice = action.payload;
      })
      .addCase(fetchSalesInvoiceByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create sales invoice
    builder
      .addCase(createSalesInvoice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSalesInvoice.fulfilled, (state, action) => {
        state.loading = false;
        state.salesInvoices.push(action.payload);
      })
      .addCase(createSalesInvoice.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create sales invoice';
        } else {
          state.error = (action.payload as string) || 'Failed to create sales invoice';
        }
      });

    // Update sales invoice
    builder
      .addCase(updateSalesInvoice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSalesInvoice.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedSalesInvoice = action.payload;

        const index = state.salesInvoices.findIndex((si) => si.name === action.payload.name);
        if (index !== -1) {
          state.salesInvoices[index] = action.payload;
        }
      })
      .addCase(updateSalesInvoice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete sales invoice
    builder
      .addCase(deleteSalesInvoice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSalesInvoice.fulfilled, (state, action) => {
        state.loading = false;
        state.salesInvoices = state.salesInvoices.filter((si) => si.name !== action.payload);
      })
      .addCase(deleteSalesInvoice.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete sales invoice';
        } else {
          state.error = (action.payload as string) || 'Failed to delete sales invoice';
        }
      });
  },
});

export const { clearSelectedSalesInvoice, clearSalesInvoiceError } = salesInvoiceSlice.actions;
export default salesInvoiceSlice.reducer;