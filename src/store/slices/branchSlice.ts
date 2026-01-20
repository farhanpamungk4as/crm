// store/slices/branchSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { branchService } from '../../services/branchService';
import type { Branch, BranchResponse, FetchBranchesParams  } from '../../types/branch';

interface BranchState {
  branches: Branch[];
  selectedBranch: Branch | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: BranchState = {
  branches: [],
  selectedBranch: null,
  pagination: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchBranches = createAsyncThunk<
  BranchResponse,
  FetchBranchesParams | undefined
>(
  'branch/fetchBranches',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await branchService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch branches');
    }
  }
);

export const fetchBranchByName = createAsyncThunk<Branch, string>(
  'branch/fetchBranchByName',
  async (name, { rejectWithValue }) => {
    try {
      const response = await branchService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch branch');
    }
  }
);

export const createBranch = createAsyncThunk<
  Branch,
  Partial<Branch>,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'branch/createBranch',
  async (payload, { rejectWithValue }) => {
    try {
      const createdBranch = await branchService.create(payload);
      return createdBranch;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create branch',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateBranch = createAsyncThunk<
  Branch,
  { name: string; payload: Partial<Branch> },
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'branch/updateBranch',
  async ({ name, payload }, { rejectWithValue }) => {
    try {
      const updatedBranch = await branchService.update(name, payload);
      return updatedBranch;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to update branch',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const deleteBranch = createAsyncThunk<
  string, // return name yang dihapus
  string, // param name
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'branch/deleteBranch',
  async (name, { rejectWithValue }) => {
    try {
      await branchService.delete(name);
      return name; // kembalikan name untuk hapus dari state
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete branch',
      };
      return rejectWithValue(errResponse);
    }
  }
);



const branchSlice = createSlice({
  name: 'branch',
  initialState,
  reducers: {
    clearSelectedBranch: (state) => {
      state.selectedBranch = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all branches
    builder
      .addCase(fetchBranches.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBranches.fulfilled, (state, action: PayloadAction<BranchResponse>) => {
        state.loading = false;
        state.branches = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchBranches.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch branch by ID
    builder
      .addCase(fetchBranchByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBranchByName.fulfilled, (state, action: PayloadAction<Branch>) => {
        state.loading = false;
        state.selectedBranch = action.payload;
      })
      .addCase(fetchBranchByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

      builder
      .addCase(createBranch.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBranch.fulfilled, (state, action: PayloadAction<Branch>) => {
        state.loading = false;
        state.branches.push(action.payload);
      })
      .addCase(createBranch.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create branch';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to create branch';
        }
      });

    // Update branch
    builder
      .addCase(updateBranch.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBranch.fulfilled, (state, action: PayloadAction<Branch>) => {
        state.loading = false;
        state.selectedBranch = action.payload;

        // Update juga di daftar branches jika sudah ada di state
        const index = state.branches.findIndex(b => b.name === action.payload.name);
        if (index !== -1) {
          state.branches[index] = action.payload;
        }
      })
      .addCase(updateBranch.rejected, (state, action) => {
  state.loading = false;

  // Jika payload structured (bukan string)
  if (action.payload && typeof action.payload === 'object') {
    const payload = action.payload as { message?: string; error?: string };
    state.error = payload.error || payload.message || 'Failed to update branch';
  } else {
    state.error = (action.payload as unknown as string) || 'Failed to update branch';
  }
});

builder
      .addCase(deleteBranch.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBranch.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.branches = state.branches.filter((b) => b.name !== action.payload);
      })
      .addCase(deleteBranch.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete branch';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to delete branch';
        }
      });


  },
});

export const { clearSelectedBranch, clearError } = branchSlice.actions;
export default branchSlice.reducer;