// store/slices/userSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userService } from '../../services/userService';
import type { User, UserResponse, FetchUserParams, UserRequest } from '../../types/user';

interface UserState {
  users: User[];
  selectedUser: User | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  users: [],
  selectedUser: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchUsers = createAsyncThunk(
  'user/fetchUsers',
  async (params: FetchUserParams = {}, { rejectWithValue }) => {
    try {
      const response = await userService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch Users');
    }
  }
);

// Get by ID
export const fetchUserById = createAsyncThunk(
  'user/fetchUserById',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await userService.getById(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch User');
    }
  }
);

// Create
export const createUser = createAsyncThunk(
  'user/createUser',
  async (payload: Partial<UserRequest>, { rejectWithValue }) => {
    try {
      const createdUser = await userService.create(payload);
      return createdUser;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create User',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updateUser = createAsyncThunk(
  'user/updateUser',
  async ({ name, payload }: { name: string; payload: Partial<User> }, { rejectWithValue }) => {
    try {
      const updatedUser = await userService.update(name, payload);
      return updatedUser;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update User';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deleteUser = createAsyncThunk(
  'user/deleteUser',
  async (name: string, { rejectWithValue }) => {
    try {
      await userService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete User',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearSelectedUser: (state) => {
      state.selectedUser = null;
    },
    clearUserError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUser = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users.push(action.payload);
      })
      .addCase(createUser.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create User';
        } else {
          state.error = (action.payload as string) || 'Failed to create User';
        }
      });

    // Update by ID
    builder
      .addCase(updateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUser = action.payload;

        const index = state.users.findIndex((u) => u.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deleteUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users = state.users.filter((u: any) => u.id !== parseInt(action.payload));
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete User';
        } else {
          state.error = (action.payload as string) || 'Failed to delete User';
        }
      });
  },
});

export const { clearSelectedUser, clearUserError } = userSlice.actions;
export default userSlice.reducer;