// store/slices/userPermissionSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userPermissionService } from '../../services/userPermissionService';
import type {
  UserPermission,
  UserPermissionResponse,
  FetchUserPermissionParams,
  UserPermissionRequest,
} from '../../types/userPermission';

interface UserPermissionState {
  userPermissions: UserPermission[];
  selectedUserPermission: UserPermission | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserPermissionState = {
  userPermissions: [],
  selectedUserPermission: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchUserPermissions = createAsyncThunk(
  'userPermission/fetchUserPermissions',
  async (params: FetchUserPermissionParams = {}, { rejectWithValue }) => {
    try {
      const response = await userPermissionService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch User Permissions'
      );
    }
  }
);

// Get by name
export const fetchUserPermissionByName = createAsyncThunk(
  'userPermission/fetchUserPermissionByName',
  async (user_ref: string, { rejectWithValue }) => {
    try {
      const response = await userPermissionService.getByName(user_ref);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch User Permission'
      );
    }
  }
);

// Create
export const createUserPermission = createAsyncThunk(
  'userPermission/createUserPermission',
  async (payload: Partial<UserPermissionRequest>, { rejectWithValue }) => {
    try {
      const createdUserPermission = await userPermissionService.create(payload);
      return createdUserPermission;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create User Permission',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by name
export const updateUserPermission = createAsyncThunk(
  'userPermission/updateUserPermission',
  async (
    { name, payload }: { name: string; payload: Partial<UserPermissionRequest> },
    { rejectWithValue }
  ) => {
    try {
      const updatedUserPermission = await userPermissionService.update(name, payload);
      return updatedUserPermission;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update User Permission';
      return rejectWithValue(message);
    }
  }
);

// Delete by name
export const deleteUserPermission = createAsyncThunk(
  'userPermission/deleteUserPermission',
  async (name: string, { rejectWithValue }) => {
    try {
      await userPermissionService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete User Permission',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const userPermissionSlice = createSlice({
  name: 'userPermission',
  initialState,
  reducers: {
    clearSelectedUserPermission: (state) => {
      state.selectedUserPermission = null;
    },
    clearUserPermissionError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchUserPermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserPermissions.fulfilled, (state, action) => {
        state.loading = false;
        state.userPermissions = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchUserPermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by name
    builder
      .addCase(fetchUserPermissionByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserPermissionByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUserPermission = action.payload;
      })
      .addCase(fetchUserPermissionByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createUserPermission.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUserPermission.fulfilled, (state, action) => {
        state.loading = false;
        state.userPermissions.unshift(action.payload);
      })
      .addCase(createUserPermission.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to create User Permission';
        } else {
          state.error = (action.payload as string) || 'Failed to create User Permission';
        }
      });

    // Update by name
    builder
      .addCase(updateUserPermission.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserPermission.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUserPermission = action.payload;

        const index = state.userPermissions.findIndex(
          (p) => p.name === action.payload.name
        );
        if (index !== -1) {
          state.userPermissions[index] = action.payload;
        }
      })
      .addCase(updateUserPermission.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by name
    builder
      .addCase(deleteUserPermission.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUserPermission.fulfilled, (state, action) => {
        state.loading = false;
        state.userPermissions = state.userPermissions.filter(
          (p) => p.name !== action.payload
        );
      })
      .addCase(deleteUserPermission.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error =
            payload.error || payload.message || 'Failed to delete User Permission';
        } else {
          state.error = (action.payload as string) || 'Failed to delete User Permission';
        }
      });
  },
});

export const { clearSelectedUserPermission, clearUserPermissionError } =
  userPermissionSlice.actions;
export default userPermissionSlice.reducer;