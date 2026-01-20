// store/slices/employeeSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { employeeService } from '../../services/employeeService';
import type {
  Employee,
  EmployeeResponse,
  FetchEmployeeParams,
  EmployeeRequest,
} from '../../types/employee';

interface EmployeeState {
  employees: Employee[];
  selectedEmployee: Employee | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: EmployeeState = {
  employees: [],
  selectedEmployee: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchEmployees = createAsyncThunk(
  'employee/fetchEmployees',
  async (params: FetchEmployeeParams = {}, { rejectWithValue }) => {
    try {
      const response = await employeeService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Employees'
      );
    }
  }
);

// Get by ID
export const fetchEmployeeById = createAsyncThunk(
  'employee/fetchEmployeeById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await employeeService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Employee'
      );
    }
  }
);

// Create
export const createEmployee = createAsyncThunk(
  'employee/createEmployee',
  async (payload: Partial<EmployeeRequest>, { rejectWithValue }) => {
    try {
      const createdEmployee = await employeeService.create(payload);
      return createdEmployee;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create Employee',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updateEmployee = createAsyncThunk(
  'employee/updateEmployee',
  async (
    { id, payload }: { id: string; payload: Partial<Employee> },
    { rejectWithValue }
  ) => {
    try {
      const updatedEmployee = await employeeService.update(id, payload);
      return updatedEmployee;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update Employee';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deleteEmployee = createAsyncThunk(
  'employee/deleteEmployee',
  async (id: string, { rejectWithValue }) => {
    try {
      await employeeService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete Employee',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const employeeSlice = createSlice({
  name: 'employee',
  initialState,
  reducers: {
    clearSelectedEmployee: (state) => {
      state.selectedEmployee = null;
    },
    clearEmployeeError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchEmployeeById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedEmployee = action.payload;
      })
      .addCase(fetchEmployeeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.loading = false;
        state.employees.push(action.payload);
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create Employee';
        } else {
          state.error = (action.payload as string) || 'Failed to create Employee';
        }
      });

    // Update by ID
    builder
      .addCase(updateEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedEmployee = action.payload;

        const index = state.employees.findIndex((e) => e.id === action.payload.id);
        if (index !== -1) {
          state.employees[index] = action.payload;
        }
      })
      .addCase(updateEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deleteEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = state.employees.filter(
          (e: any) => e.id !== parseInt(action.payload)
        );
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete Employee';
        } else {
          state.error = (action.payload as string) || 'Failed to delete Employee';
        }
      });
  },
});

export const { clearSelectedEmployee, clearEmployeeError } = employeeSlice.actions;
export default employeeSlice.reducer;