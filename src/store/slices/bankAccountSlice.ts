// store/slices/bankAccountSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { bankAccountService } from '../../services/bankAccountService';
import type { BankAccount, BankAccountResponse, FetchBankAccountsParams } from '../../types/bankAccount';

interface BankAccountState {
  bankAccounts: BankAccount[];
  selectedBankAccount: BankAccount | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: BankAccountState = {
  bankAccounts: [],
  selectedBankAccount: null,
  pagination: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchBankAccounts = createAsyncThunk<
  BankAccountResponse,
  FetchBankAccountsParams | undefined
>(
  'bankAccount/fetchBankAccounts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await bankAccountService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch bank accounts');
    }
  }
);

export const fetchBankAccountByName = createAsyncThunk<BankAccount, string>(
  'bankAccount/fetchBankAccountByName',
  async (name, { rejectWithValue }) => {
    try {
      const response = await bankAccountService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch bank account');
    }
  }
);

export const createBankAccount = createAsyncThunk<
  BankAccount,
  Partial<BankAccount>,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'bankAccount/createBankAccount',
  async (payload, { rejectWithValue }) => {
    try {
      const createdBankAccount = await bankAccountService.create(payload);
      return createdBankAccount;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create bank account',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateBankAccount = createAsyncThunk<
  BankAccount,
  { name: string; payload: Partial<BankAccount> },
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'bankAccount/updateBankAccount',
  async ({ name, payload }, { rejectWithValue }) => {
    try {
      const updatedBankAccount = await bankAccountService.update(name, payload);
      return updatedBankAccount;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to update bank account',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const deleteBankAccount = createAsyncThunk<
  string,
  string,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'bankAccount/deleteBankAccount',
  async (name, { rejectWithValue }) => {
    try {
      await bankAccountService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete bank account',
      };
      return rejectWithValue(errResponse);
    }
  }
);

const bankAccountSlice = createSlice({
  name: 'bankAccount',
  initialState,
  reducers: {
    clearSelectedBankAccount: (state) => {
      state.selectedBankAccount = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all bank accounts
    builder
      .addCase(fetchBankAccounts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBankAccounts.fulfilled, (state, action: PayloadAction<BankAccountResponse>) => {
        state.loading = false;
        state.bankAccounts = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchBankAccounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch bank account by name
    builder
      .addCase(fetchBankAccountByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBankAccountByName.fulfilled, (state, action: PayloadAction<BankAccount>) => {
        state.loading = false;
        state.selectedBankAccount = action.payload;
      })
      .addCase(fetchBankAccountByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create bank account
    builder
      .addCase(createBankAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBankAccount.fulfilled, (state, action: PayloadAction<BankAccount>) => {
        state.loading = false;
        state.bankAccounts.push(action.payload);
      })
      .addCase(createBankAccount.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create bank account';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to create bank account';
        }
      });

    // Update bank account
    builder
      .addCase(updateBankAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBankAccount.fulfilled, (state, action: PayloadAction<BankAccount>) => {
        state.loading = false;
        state.selectedBankAccount = action.payload;

        const index = state.bankAccounts.findIndex(b => b.name === action.payload.name);
        if (index !== -1) {
          state.bankAccounts[index] = action.payload;
        }
      })
      .addCase(updateBankAccount.rejected, (state, action) => {
        state.loading = false;

        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to update bank account';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to update bank account';
        }
      });

    // Delete bank account
    builder
      .addCase(deleteBankAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBankAccount.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.bankAccounts = state.bankAccounts.filter((b) => b.name !== action.payload);
      })
      .addCase(deleteBankAccount.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete bank account';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to delete bank account';
        }
      });
  },
});

export const { clearSelectedBankAccount, clearError } = bankAccountSlice.actions;
export default bankAccountSlice.reducer;