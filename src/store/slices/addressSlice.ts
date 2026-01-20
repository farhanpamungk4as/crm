// store/slices/addressSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { addressService } from '../../services/addressService';
import type {
  Address,
  AddressResponse,
  FetchAddressParams,
  AddressRequest,
} from '../../types/address';

interface AddressState {
  addresses: Address[];
  selectedAddress: Address | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: AddressState = {
  addresses: [],
  selectedAddress: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchAddresses = createAsyncThunk(
  'address/fetchAddresses',
  async (params: FetchAddressParams = {}, { rejectWithValue }) => {
    try {
      const response = await addressService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Addresses'
      );
    }
  }
);

// Get by ID
export const fetchAddressById = createAsyncThunk(
  'address/fetchAddressById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await addressService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch Address');
    }
  }
);

// Create
export const createAddress = createAsyncThunk(
  'address/createAddress',
  async (payload: Partial<AddressRequest>, { rejectWithValue }) => {
    try {
      const createdAddress = await addressService.create(payload);
      return createdAddress;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create Address',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updateAddress = createAsyncThunk(
  'address/updateAddress',
  async (
    { id, payload }: { id: string; payload: Partial<Address> },
    { rejectWithValue }
  ) => {
    try {
      const updatedAddress = await addressService.update(id, payload);
      return updatedAddress;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update Address';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deleteAddress = createAsyncThunk(
  'address/deleteAddress',
  async (id: string, { rejectWithValue }) => {
    try {
      await addressService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete Address',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const addressSlice = createSlice({
  name: 'address',
  initialState,
  reducers: {
    clearSelectedAddress: (state) => {
      state.selectedAddress = null;
    },
    clearAddressError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchAddresses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.loading = false;
        state.addresses = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchAddressById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAddressById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedAddress = action.payload;
      })
      .addCase(fetchAddressById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        state.loading = false;
        state.addresses.push(action.payload);
      })
      .addCase(createAddress.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create Address';
        } else {
          state.error = (action.payload as string) || 'Failed to create Address';
        }
      });

    // Update by ID
    builder
      .addCase(updateAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAddress.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedAddress = action.payload;

        const index = state.addresses.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.addresses[index] = action.payload;
        }
      })
      .addCase(updateAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deleteAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.loading = false;
        state.addresses = state.addresses.filter(
          (a: any) => a.id !== parseInt(action.payload)
        );
      })
      .addCase(deleteAddress.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete Address';
        } else {
          state.error = (action.payload as string) || 'Failed to delete Address';
        }
      });
  },
});

export const { clearSelectedAddress, clearAddressError } = addressSlice.actions;
export default addressSlice.reducer;