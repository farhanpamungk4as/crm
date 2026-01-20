// store/slices/customerGroupSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { customerGroupService } from '../../services/customerGroupService';
import type {
  CustomerGroup,
  CustomerGroupResponse,
  FetchCustomerGroupParams,
  CustomerGroupRequest,
} from '../../types/customerGroup';

interface CustomerGroupState {
  customerGroups: CustomerGroup[];
  selectedCustomerGroup: CustomerGroup | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: CustomerGroupState = {
  customerGroups: [],
  selectedCustomerGroup: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchCustomerGroups = createAsyncThunk(
  'customerGroup/fetchCustomerGroups',
  async (params: FetchCustomerGroupParams = {}, { rejectWithValue }) => {
    try {
      const response = await customerGroupService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Customer Groups'
      );
    }
  }
);

// Get by ID
export const fetchCustomerGroupById = createAsyncThunk(
  'customerGroup/fetchCustomerGroupById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await customerGroupService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Customer Group'
      );
    }
  }
);

// Create
export const createCustomerGroup = createAsyncThunk(
  'customerGroup/createCustomerGroup',
  async (payload: Partial<CustomerGroupRequest>, { rejectWithValue }) => {
    try {
      const createdCustomerGroup = await customerGroupService.create(payload);
      return createdCustomerGroup;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create Customer Group',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updateCustomerGroup = createAsyncThunk(
  'customerGroup/updateCustomerGroup',
  async (
    { id, payload }: { id: string; payload: Partial<CustomerGroup> },
    { rejectWithValue }
  ) => {
    try {
      const updatedCustomerGroup = await customerGroupService.update(id, payload);
      return updatedCustomerGroup;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update Customer Group';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deleteCustomerGroup = createAsyncThunk(
  'customerGroup/deleteCustomerGroup',
  async (id: string, { rejectWithValue }) => {
    try {
      await customerGroupService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete Customer Group',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const customerGroupSlice = createSlice({
  name: 'customerGroup',
  initialState,
  reducers: {
    clearSelectedCustomerGroup: (state) => {
      state.selectedCustomerGroup = null;
    },
    clearCustomerGroupError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchCustomerGroups.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerGroups.fulfilled, (state, action) => {
        state.loading = false;
        state.customerGroups = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCustomerGroups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchCustomerGroupById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomerGroupById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCustomerGroup = action.payload;
      })
      .addCase(fetchCustomerGroupById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createCustomerGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCustomerGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.customerGroups.push(action.payload);
      })
      .addCase(createCustomerGroup.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to create Customer Group';
        } else {
          state.error = (action.payload as string) || 'Failed to create Customer Group';
        }
      });

    // Update by ID
    builder
      .addCase(updateCustomerGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCustomerGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCustomerGroup = action.payload;

        const index = state.customerGroups.findIndex(
          (cg) => cg.id === action.payload.id
        );
        if (index !== -1) {
          state.customerGroups[index] = action.payload;
        }
      })
      .addCase(updateCustomerGroup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deleteCustomerGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCustomerGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.customerGroups = state.customerGroups.filter(
          (cg: any) => cg.id !== parseInt(action.payload)
        );
      })
      .addCase(deleteCustomerGroup.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to delete Customer Group';
        } else {
          state.error = (action.payload as string) || 'Failed to delete Customer Group';
        }
      });
  },
});

export const { clearSelectedCustomerGroup, clearCustomerGroupError } =
  customerGroupSlice.actions;
export default customerGroupSlice.reducer;