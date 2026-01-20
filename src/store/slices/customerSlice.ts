// store/slices/customerSlice.ts

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { customerService } from '../../services/customerService';
import type { Customer, CustomerResponse, FetchCustomerParams, CustomerRequest } from '../../types/customer';

interface CustomerState {
  customers: Customer[];
  selectedCustomer: Customer | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: CustomerState = {
  customers: [],
  selectedCustomer: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

export const fetchCustomers = createAsyncThunk(
  'customer/fetchCustomers',
  async (params: FetchCustomerParams = {}, { rejectWithValue }) => {
    try {
      const response = await customerService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch customers');
    }
  }
);

export const fetchCustomerByName = createAsyncThunk(
  'customer/fetchCustomerByName',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await customerService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch customer');
    }
  }
);

export const createCustomer = createAsyncThunk(
  'customer/createCustomer',
  async (payload: Partial<CustomerRequest>, { rejectWithValue }) => {
    try {
      const createdCustomer = await customerService.create(payload);
      return createdCustomer;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create customer',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateCustomer = createAsyncThunk(
  'customer/updateCustomer',
  async ({ name, payload }: { name: string; payload: Partial<CustomerRequest> }, { rejectWithValue }) => {
    try {
      const updatedCustomer = await customerService.update(name, payload);
      return updatedCustomer;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to update customer',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const deleteCustomer = createAsyncThunk(
  'customer/deleteCustomer',
  async (name: string, { rejectWithValue }) => {
    try {
      await customerService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete customer',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    clearSelectedCustomer: (state) => {
      state.selectedCustomer = null;
    },
    clearCustomerError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all customers
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch customer by name
    builder
      .addCase(fetchCustomerByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCustomer = action.payload;
      })
      .addCase(fetchCustomerByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create customer
    builder
      .addCase(createCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customers.push(action.payload);
      })
      .addCase(createCustomer.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create customer';
        } else {
          state.error = (action.payload as string) || 'Failed to create customer';
        }
      });

    // Update customer
    builder
      .addCase(updateCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCustomer = action.payload;

        // Update also in list if already exists in state
        const index = state.customers.findIndex(c => c.name === action.payload.name);
        if (index !== -1) {
          state.customers[index] = action.payload;
        }
      })
      .addCase(updateCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete customer
    builder
      .addCase(deleteCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = state.customers.filter((c) => c.name !== action.payload);
      })
      .addCase(deleteCustomer.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete customer';
        } else {
          state.error = (action.payload as string) || 'Failed to delete customer';
        }
      });
  },
});

export const { clearSelectedCustomer, clearCustomerError } = customerSlice.actions;
export default customerSlice.reducer;