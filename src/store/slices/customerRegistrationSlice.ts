// store/slices/customerRegistrationSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { customerRegistrationService } from '../../services/customerRegistrationService';
import type {
  CustomerRegistration,
  CustomerRegistrationResponse,
  FetchCustomerRegistrationParams,
  CustomerRegistrationRequest,
} from '../../types/customerRegistration';

interface CustomerRegistrationState {
  customerRegistrations: CustomerRegistration[];
  selectedCustomerRegistration: CustomerRegistration | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: CustomerRegistrationState = {
  customerRegistrations: [],
  selectedCustomerRegistration: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchCustomerRegistrations = createAsyncThunk(
  'customerRegistration/fetchCustomerRegistrations',
  async (params: FetchCustomerRegistrationParams = {}, { rejectWithValue }) => {
    try {
      const response = await customerRegistrationService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Customer Registrations'
      );
    }
  }
);

// Get by ID
export const fetchCustomerRegistrationById = createAsyncThunk(
  'customerRegistration/fetchCustomerRegistrationById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await customerRegistrationService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Customer Registration'
      );
    }
  }
);

// Create
export const createCustomerRegistration = createAsyncThunk(
  'customerRegistration/createCustomerRegistration',
  async (payload: Partial<CustomerRegistrationRequest>, { rejectWithValue }) => {
    try {
      const createdCustomerRegistration = await customerRegistrationService.create(payload);
      return createdCustomerRegistration;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create Customer Registration',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updateCustomerRegistration = createAsyncThunk(
  'customerRegistration/updateCustomerRegistration',
  async (
    { id, payload }: { id: string; payload: Partial<CustomerRegistration> },
    { rejectWithValue }
  ) => {
    try {
      const updatedCustomerRegistration = await customerRegistrationService.update(
        id,
        payload
      );
      return updatedCustomerRegistration;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update Customer Registration';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deleteCustomerRegistration = createAsyncThunk(
  'customerRegistration/deleteCustomerRegistration',
  async (id: string, { rejectWithValue }) => {
    try {
      await customerRegistrationService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete Customer Registration',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Submit for approval
export const submitCustomerRegistration = createAsyncThunk(
  'customerRegistration/submitCustomerRegistration',
  async (id: number, { rejectWithValue }) => {
    try {
      await customerRegistrationService.submit(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to submit Customer Registration',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const rejectCustomerRegistration = createAsyncThunk(
  'customerRegistration/rejectCustomerRegistration',
  async (id: number, { rejectWithValue }) => {
    try {
      await customerRegistrationService.reject(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to reject Customer Registration',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const customerRegistrationSlice = createSlice({
  name: 'customerRegistration',
  initialState,
  reducers: {
    clearSelectedCustomerRegistration: (state) => {
      state.selectedCustomerRegistration = null;
    },
    clearCustomerRegistrationError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchCustomerRegistrations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerRegistrations.fulfilled, (state, action) => {
        state.loading = false;
        state.customerRegistrations = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCustomerRegistrations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchCustomerRegistrationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerRegistrationById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCustomerRegistration = action.payload;
      })
      .addCase(fetchCustomerRegistrationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createCustomerRegistration.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCustomerRegistration.fulfilled, (state, action) => {
        state.loading = false;
        state.customerRegistrations.push(action.payload);
      })
      .addCase(createCustomerRegistration.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to create Customer Registration';
        } else {
          state.error =
            (action.payload as string) || 'Failed to create Customer Registration';
        }
      });

    // Update by ID
    builder
      .addCase(updateCustomerRegistration.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCustomerRegistration.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCustomerRegistration = action.payload;

        const index = state.customerRegistrations.findIndex(
          (cr) => cr.id === action.payload.id
        );
        if (index !== -1) {
          state.customerRegistrations[index] = action.payload;
        }
      })
      .addCase(updateCustomerRegistration.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deleteCustomerRegistration.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCustomerRegistration.fulfilled, (state, action) => {
        state.loading = false;
        state.customerRegistrations = state.customerRegistrations.filter(
          (cr: any) => cr.id !== action.payload
        );
      })
      .addCase(deleteCustomerRegistration.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to delete Customer Registration';
        } else {
          state.error =
            (action.payload as string) || 'Failed to delete Customer Registration';
        }
      });

    // Submit for approval
    builder
      .addCase(submitCustomerRegistration.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitCustomerRegistration.fulfilled, (state, action) => {
        state.loading = false;
        // Update workflow_state di list jika ada
        const index = state.customerRegistrations.findIndex(
          (cr: any) => cr.id === action.payload
        );
        if (index !== -1) {
          // Bisa update workflow_state sesuai kebutuhan
          // state.customerRegistrations[index].workflow_state = 'submitted';
        }
        // Update selectedCustomerRegistration jika ada
        if (state.selectedCustomerRegistration?.id === action.payload) {
          // state.selectedCustomerRegistration.workflow_state = 'submitted';
        }
      })
      .addCase(submitCustomerRegistration.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to submit Customer Registration';
        } else {
          state.error =
            (action.payload as string) || 'Failed to submit Customer Registration';
        }
      });

      builder
      .addCase(rejectCustomerRegistration.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(rejectCustomerRegistration.fulfilled, (state, action) => {
        state.loading = false;
        // Update docstatus_id = 2 (Rejected)
        const index = state.customerRegistrations.findIndex(
          (cr: any) => cr.id === action.payload
        );
        if (index !== -1) {
          state.customerRegistrations[index].docstatus_id = 2;
          state.customerRegistrations[index].workflow_state = 'Rejected';
        }
        if (state.selectedCustomerRegistration?.id === action.payload) {
          state.selectedCustomerRegistration.docstatus_id = 2;
          state.selectedCustomerRegistration.workflow_state = 'Rejected';
        }
      })
      .addCase(rejectCustomerRegistration.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to reject Customer Registration';
        } else {
          state.error =
            (action.payload as string) || 'Failed to reject Customer Registration';
        }
      });
  },
});

export const { clearSelectedCustomerRegistration, clearCustomerRegistrationError } =
  customerRegistrationSlice.actions;
export default customerRegistrationSlice.reducer;