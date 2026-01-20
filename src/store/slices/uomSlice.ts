// store/slices/itemUomSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { itemUomService } from '../../services/uomService';
import type { ItemUom, ItemUomResponse, FetchItemUomsParams } from '../../types/uom';

interface ItemUomState {
  itemUoms: ItemUom[];
  selectedItemUom: ItemUom | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: ItemUomState = {
  itemUoms: [],
  selectedItemUom: null,
  pagination: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchItemUoms = createAsyncThunk<
  ItemUomResponse,
  FetchItemUomsParams | undefined
>(
  'itemUom/fetchItemUoms',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await itemUomService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch item UOMs');
    }
  }
);

export const fetchItemUomByName = createAsyncThunk<ItemUom, string>(
  'itemUom/fetchItemUomByName',
  async (name, { rejectWithValue }) => {
    try {
      const response = await itemUomService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch item UOM');
    }
  }
);

export const createItemUom = createAsyncThunk<
  ItemUom,
  Partial<ItemUom>,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'itemUom/createItemUom',
  async (payload, { rejectWithValue }) => {
    try {
      const createdItemUom = await itemUomService.create(payload);
      return createdItemUom;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create item UOM',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateItemUom = createAsyncThunk<
  ItemUom,
  { name: string; payload: Partial<ItemUom> },
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'itemUom/updateItemUom',
  async ({ name, payload }, { rejectWithValue }) => {
    try {
      const updatedItemUom = await itemUomService.update(name, payload);
      return updatedItemUom;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to update item UOM',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const deleteItemUom = createAsyncThunk<
  string,
  string,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'itemUom/deleteItemUom',
  async (name, { rejectWithValue }) => {
    try {
      await itemUomService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete item UOM',
      };
      return rejectWithValue(errResponse);
    }
  }
);

const itemUomSlice = createSlice({
  name: 'itemUom',
  initialState,
  reducers: {
    clearSelectedItemUom: (state) => {
      state.selectedItemUom = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all item UOMs
    builder
      .addCase(fetchItemUoms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItemUoms.fulfilled, (state, action: PayloadAction<ItemUomResponse>) => {
        state.loading = false;
        state.itemUoms = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchItemUoms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch item UOM by name
    builder
      .addCase(fetchItemUomByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItemUomByName.fulfilled, (state, action: PayloadAction<ItemUom>) => {
        state.loading = false;
        state.selectedItemUom = action.payload;
      })
      .addCase(fetchItemUomByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create item UOM
    builder
      .addCase(createItemUom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createItemUom.fulfilled, (state, action: PayloadAction<ItemUom>) => {
        state.loading = false;
        state.itemUoms.push(action.payload);
      })
      .addCase(createItemUom.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create item UOM';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to create item UOM';
        }
      });

    // Update item UOM
    builder
      .addCase(updateItemUom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateItemUom.fulfilled, (state, action: PayloadAction<ItemUom>) => {
        state.loading = false;
        state.selectedItemUom = action.payload;

        const index = state.itemUoms.findIndex(uom => uom.name === action.payload.name);
        if (index !== -1) {
          state.itemUoms[index] = action.payload;
        }
      })
      .addCase(updateItemUom.rejected, (state, action) => {
        state.loading = false;

        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to update item UOM';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to update item UOM';
        }
      });

    // Delete item UOM
    builder
      .addCase(deleteItemUom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteItemUom.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.itemUoms = state.itemUoms.filter((uom) => uom.name !== action.payload);
      })
      .addCase(deleteItemUom.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete item UOM';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to delete item UOM';
        }
      });
  },
});

export const { clearSelectedItemUom, clearError } = itemUomSlice.actions;
export default itemUomSlice.reducer;