import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { roleService } from '../../services/roleService';
import type { Role, RoleResponse, FetchRolesParams, RoleRequest } from '../../types/role';

interface RoleState {
  roles: Role[];
  selectedRole: Role | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: RoleState = {
  roles: [],
  selectedRole: null,
  pagination: null,
  loading: false,
  error: null,
};

// Async Thunks
export const fetchRoles = createAsyncThunk<
  RoleResponse,
  FetchRolesParams | undefined
>(
  'role/fetchRoles',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await roleService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch roles');
    }
  }
);

export const fetchRoleByName = createAsyncThunk<Role, string>(
  'role/fetchRoleByName',
  async (name, { rejectWithValue }) => {
    try {
      const response = await roleService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch role');
    }
  }
);

export const updateRole = createAsyncThunk<
  Role,
  { name: string; payload: Partial<Role> },
  { rejectValue: string }
>(
  'role/updateRole',
  async ({ name, payload }, { rejectWithValue }) => {
    try {
      const updatedRole = await roleService.update(name, payload);
      return updatedRole;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update role';
      return rejectWithValue(message);
    }
  }
);

export const createRole = createAsyncThunk<
  Role,
  Partial<RoleRequest>,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'role/createRole',
  async (payload, { rejectWithValue }) => {
    try {
      const newRole = await roleService.create(payload);
      return newRole;
    } catch (error: any) {
      const message =
        error?.response?.data || error?.message || 'Failed to create role';
      return rejectWithValue(message);
    }
  }
);

export const deleterole = createAsyncThunk<
  string, // return name yang dihapus
  string, // param name
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'role/deleterole',
  async (name, { rejectWithValue }) => {
    try {
      await roleService.delete(name);
      return name; // kembalikan name untuk hapus dari state
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete role',
      };
      return rejectWithValue(errResponse);
    }
  }
);


const roleSlice = createSlice({
  name: 'role',
  initialState,
  reducers: {
    clearSelectedRole: (state) => {
      state.selectedRole = null;
    },
    clearRoleError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoles.fulfilled, (state, action: PayloadAction<RoleResponse>) => {
        state.loading = false;
        state.roles = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchRoleByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoleByName.fulfilled, (state, action: PayloadAction<Role>) => {
        state.loading = false;
        state.selectedRole = action.payload;
      })
      .addCase(fetchRoleByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(createRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRole.fulfilled, (state, action: PayloadAction<Role>) => {
        state.loading = false;
        state.roles.unshift(action.payload); 
      })
      .addCase(createRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRole.fulfilled, (state, action: PayloadAction<Role>) => {
        state.loading = false;
        state.selectedRole = action.payload;

        const index = state.roles.findIndex((r) => r.name === action.payload.name);
        if (index !== -1) {
          state.roles[index] = action.payload;
        }
      })
      .addCase(updateRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

      builder
            .addCase(deleterole.pending, (state) => {
              state.loading = true;
              state.error = null;
            })
            .addCase(deleterole.fulfilled, (state, action: PayloadAction<string>) => {
              state.loading = false;
              state.roles = state.roles.filter((b) => b.name !== action.payload);
            })
            .addCase(deleterole.rejected, (state, action) => {
              state.loading = false;
              if (action.payload && typeof action.payload === 'object') {
                const payload = action.payload as { message?: string; error?: string };
                state.error = payload.error || payload.message || 'Failed to delete role';
              } else {
                state.error = (action.payload as unknown as string) || 'Failed to delete role';
              }
            });

      
  },
});

export const { clearSelectedRole, clearRoleError } = roleSlice.actions;
export default roleSlice.reducer;
