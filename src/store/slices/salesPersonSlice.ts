// store/slices/salesPersonSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { salesPersonService } from '../../services/salesPersonService';
import type {
  SalesPerson,
  SalesPersonResponse,
  FetchSalesPersonParams,
  SalesPersonRequest,
} from '../../types/salesPerson';

interface SalesPersonState {
  salesPersons: SalesPerson[];
  selectedSalesPerson: SalesPerson | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: SalesPersonState = {
  salesPersons: [],
  selectedSalesPerson: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchSalesPersons = createAsyncThunk(
  'salesPerson/fetchSalesPersons',
  async (params: FetchSalesPersonParams = {}, { rejectWithValue }) => {
    try {
      const response = await salesPersonService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales persons');
    }
  }
);

export const fetchSalesPersonByName = createAsyncThunk(
  'salesPerson/fetchSalesPersonByName',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await salesPersonService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales person');
    }
  }
);

export const createSalesPerson = createAsyncThunk(
  'salesPerson/createSalesPerson',
  async (payload: Partial<SalesPersonRequest>, { rejectWithValue }) => {
    try {
      const createdSalesPerson = await salesPersonService.create(payload);
      return createdSalesPerson;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create sales person',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateSalesPerson = createAsyncThunk(
  'salesPerson/updateSalesPerson',
  async (
    { name, payload }: { name: string; payload: Partial<SalesPerson> },
    { rejectWithValue }
  ) => {
    try {
      const updatedSalesPerson = await salesPersonService.update(name, payload);
      return updatedSalesPerson;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update sales person';
      return rejectWithValue(message);
    }
  }
);

export const deleteSalesPerson = createAsyncThunk(
  'salesPerson/deleteSalesPerson',
  async (name: string, { rejectWithValue }) => {
    try {
      await salesPersonService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete sales person',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const salesPersonSlice = createSlice({
  name: 'salesPerson',
  initialState,
  reducers: {
    clearSelectedSalesPerson: (state) => {
      state.selectedSalesPerson = null;
    },
    clearSalesPersonError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all sales persons
    builder
      .addCase(fetchSalesPersons.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesPersons.fulfilled, (state, action) => {
        state.loading = false;
        state.salesPersons = action.payload.data;
        state.pagination = {
          limit: action.payload.limit,
          page: action.payload.page,
          total: action.payload.total,
          total_pages: action.payload.total_pages,
        };
      })
      .addCase(fetchSalesPersons.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch sales person by name
    builder
      .addCase(fetchSalesPersonByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesPersonByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedSalesPerson = action.payload;
      })
      .addCase(fetchSalesPersonByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create sales person
    builder
      .addCase(createSalesPerson.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSalesPerson.fulfilled, (state, action) => {
        state.loading = false;
        state.salesPersons.push(action.payload);
      })
      .addCase(createSalesPerson.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create sales person';
        } else {
          state.error = (action.payload as string) || 'Failed to create sales person';
        }
      });

    // Update sales person
    builder
      .addCase(updateSalesPerson.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSalesPerson.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedSalesPerson = action.payload;

        const index = state.salesPersons.findIndex((sp) => sp.name === action.payload.name);
        if (index !== -1) {
          state.salesPersons[index] = action.payload;
        }
      })
      .addCase(updateSalesPerson.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete sales person
    builder
      .addCase(deleteSalesPerson.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSalesPerson.fulfilled, (state, action) => {
        state.loading = false;
        state.salesPersons = state.salesPersons.filter((sp) => sp.name !== action.payload);
      })
      .addCase(deleteSalesPerson.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete sales person';
        } else {
          state.error = (action.payload as string) || 'Failed to delete sales person';
        }
      });
  },
});

export const { clearSelectedSalesPerson, clearSalesPersonError } = salesPersonSlice.actions;
export default salesPersonSlice.reducer;