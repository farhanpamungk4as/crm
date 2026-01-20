// store/slices/invoicePrincipalSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { invoicePrincipalService } from '../../services/invoicePrincipalService';
import type {
  InvoicePrincipal,
  InvoicePrincipalResponse,
  FetchInvoicePrincipalParams,
  InvoicePrincipalRequest,
} from '../../types/invoicePrincipal';

interface InvoicePrincipalState {
  invoicePrincipals: InvoicePrincipal[];
  selectedInvoicePrincipal: InvoicePrincipal | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: InvoicePrincipalState = {
  invoicePrincipals: [],
  selectedInvoicePrincipal: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchInvoicePrincipals = createAsyncThunk(
  'invoicePrincipal/fetchInvoicePrincipals',
  async (params: FetchInvoicePrincipalParams = {}, { rejectWithValue }) => {
    try {
      const response = await invoicePrincipalService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch invoice principals'
      );
    }
  }
);

export const fetchInvoicePrincipalByName = createAsyncThunk(
  'invoicePrincipal/fetchInvoicePrincipalByName',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await invoicePrincipalService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch invoice principal'
      );
    }
  }
);

export const createInvoicePrincipal = createAsyncThunk(
  'invoicePrincipal/createInvoicePrincipal',
  async (payload: Partial<InvoicePrincipalRequest>, { rejectWithValue }) => {
    try {
      const createdInvoicePrincipal = await invoicePrincipalService.create(payload);
      return createdInvoicePrincipal;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create invoice principal',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateInvoicePrincipal = createAsyncThunk(
  'invoicePrincipal/updateInvoicePrincipal',
  async (
    { name, payload }: { name: string; payload: Partial<InvoicePrincipal> },
    { rejectWithValue }
  ) => {
    try {
      const updatedInvoicePrincipal = await invoicePrincipalService.update(name, payload);
      return updatedInvoicePrincipal;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update invoice principal';
      return rejectWithValue(message);
    }
  }
);

export const deleteInvoicePrincipal = createAsyncThunk(
  'invoicePrincipal/deleteInvoicePrincipal',
  async (name: number, { rejectWithValue }) => {
    try {
      await invoicePrincipalService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete invoice principal',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const invoicePrincipalSlice = createSlice({
  name: 'invoicePrincipal',
  initialState,
  reducers: {
    clearSelectedInvoicePrincipal: (state) => {
      state.selectedInvoicePrincipal = null;
    },
    clearInvoicePrincipalError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all invoice principals
    builder
      .addCase(fetchInvoicePrincipals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvoicePrincipals.fulfilled, (state, action) => {
        state.loading = false;
        state.invoicePrincipals = action.payload.data;
        state.pagination = {
          limit: action.payload.limit,
          page: action.payload.page,
          total: action.payload.total,
          total_pages: action.payload.total_pages,
        };
      })
      .addCase(fetchInvoicePrincipals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch invoice principal by name
    builder
      .addCase(fetchInvoicePrincipalByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvoicePrincipalByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedInvoicePrincipal = action.payload;
      })
      .addCase(fetchInvoicePrincipalByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create invoice principal
    builder
      .addCase(createInvoicePrincipal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInvoicePrincipal.fulfilled, (state, action) => {
        state.loading = false;
        state.invoicePrincipals.push(action.payload);
      })
      .addCase(createInvoicePrincipal.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create invoice principal';
        } else {
          state.error = (action.payload as string) || 'Failed to create invoice principal';
        }
      });

    // Update invoice principal
    builder
      .addCase(updateInvoicePrincipal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateInvoicePrincipal.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedInvoicePrincipal = action.payload;

        const index = state.invoicePrincipals.findIndex((ip) => ip.name === action.payload.name);
        if (index !== -1) {
          state.invoicePrincipals[index] = action.payload;
        }
      })
      .addCase(updateInvoicePrincipal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete invoice principal
    builder
      .addCase(deleteInvoicePrincipal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteInvoicePrincipal.fulfilled, (state, action) => {
        state.loading = false;
        state.invoicePrincipals = state.invoicePrincipals.filter(
          (ip: any) => ip.name !== action.payload
        );
      })
      .addCase(deleteInvoicePrincipal.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete invoice principal';
        } else {
          state.error = (action.payload as string) || 'Failed to delete invoice principal';
        }
      });
  },
});

export const { clearSelectedInvoicePrincipal, clearInvoicePrincipalError } =
  invoicePrincipalSlice.actions;
export default invoicePrincipalSlice.reducer;