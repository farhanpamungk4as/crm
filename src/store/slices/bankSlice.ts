// store/slices/bankSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { bankService } from '../../services/bankService';
import type { Bank, BankResponse, FetchBanksParams } from '../../types/bank';

interface BankState {
  banks: Bank[];
  selectedBank: Bank | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: BankState = {
  banks: [],
  selectedBank: null,
  pagination: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchBanks = createAsyncThunk<
  BankResponse,
  FetchBanksParams | undefined
>(
  'bank/fetchBanks',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await bankService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch banks');
    }
  }
);

export const fetchBankByName = createAsyncThunk<Bank, string>(
  'bank/fetchBankByName',
  async (name, { rejectWithValue }) => {
    try {
      const response = await bankService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch bank');
    }
  }
);

export const createBank = createAsyncThunk<
  Bank,
  Partial<Bank>,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'bank/createBank',
  async (payload, { rejectWithValue }) => {
    try {
      const createdBank = await bankService.create(payload);
      return createdBank;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create bank',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateBank = createAsyncThunk<
  Bank,
  { name: string; payload: Partial<Bank> },
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'bank/updateBank',
  async ({ name, payload }, { rejectWithValue }) => {
    try {
      const updatedBank = await bankService.update(name, payload);
      return updatedBank;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to update bank',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const deleteBank = createAsyncThunk<
  string,
  string,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'bank/deleteBank',
  async (name, { rejectWithValue }) => {
    try {
      await bankService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete bank',
      };
      return rejectWithValue(errResponse);
    }
  }
);

const bankSlice = createSlice({
  name: 'bank',
  initialState,
  reducers: {
    clearSelectedBank: (state) => {
      state.selectedBank = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all banks
    builder
      .addCase(fetchBanks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBanks.fulfilled, (state, action: PayloadAction<BankResponse>) => {
        state.loading = false;
        state.banks = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchBanks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch bank by name
    builder
      .addCase(fetchBankByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBankByName.fulfilled, (state, action: PayloadAction<Bank>) => {
        state.loading = false;
        state.selectedBank = action.payload;
      })
      .addCase(fetchBankByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create bank
    builder
      .addCase(createBank.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBank.fulfilled, (state, action: PayloadAction<Bank>) => {
        state.loading = false;
        state.banks.push(action.payload);
      })
      .addCase(createBank.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create bank';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to create bank';
        }
      });

    // Update bank
    builder
      .addCase(updateBank.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBank.fulfilled, (state, action: PayloadAction<Bank>) => {
        state.loading = false;
        state.selectedBank = action.payload;

        const index = state.banks.findIndex(b => b.name === action.payload.name);
        if (index !== -1) {
          state.banks[index] = action.payload;
        }
      })
      .addCase(updateBank.rejected, (state, action) => {
        state.loading = false;

        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to update bank';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to update bank';
        }
      });

    // Delete bank
    builder
      .addCase(deleteBank.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBank.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.banks = state.banks.filter((b) => b.name !== action.payload);
      })
      .addCase(deleteBank.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete bank';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to delete bank';
        }
      });
  },
});

export const { clearSelectedBank, clearError } = bankSlice.actions;
export default bankSlice.reducer;