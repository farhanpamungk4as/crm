import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { itemService } from '../../services/itemService';
import type { Item, ItemResponse, FetchItemParams } from '../../types/item';

interface ItemState {
  items: Item[];
  selectedItem: Item | null;
  pagination: {
    limit: number;
    page: number;
    total: number;
    total_pages: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: ItemState = {
  items: [],
  selectedItem: null,
  pagination: null,
  loading: false,
  error: null,
};

// Async Thunks
export const fetchItems = createAsyncThunk<
  ItemResponse,
  FetchItemParams | undefined
>(
  'item/fetchItems',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await itemService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch branches');
    }
  }
);

export const fetchItemByName = createAsyncThunk<Item, string>(
  'item/fetchItemByName',
  async (name, { rejectWithValue }) => {
    try {
      const response = await itemService.getByName(name);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch item');
    }
  }
);

export const createItem = createAsyncThunk<
  Item,
  Partial<Item>,
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'item/createItem',
  async (payload, { rejectWithValue }) => {
    try {
      const createdItem = await itemService.create(payload);
      return createdItem;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create item',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const updateItem = createAsyncThunk<
  Item,
  { name: string; payload: Partial<Item> },
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'item/updateItem',
  async ({ name, payload }, { rejectWithValue }) => {
    try {
      const updatedItem = await itemService.update(name, payload);
      return updatedItem;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to update item',
      };
      return rejectWithValue(errResponse);
    }
  }
);

export const deleteItem = createAsyncThunk<
  string, // return name
  string, // param name
  { rejectValue: { code?: number; status?: string; message?: string; error?: string } }
>(
  'item/deleteItem',
  async (name, { rejectWithValue }) => {
    try {
      await itemService.delete(name);
      return name;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete item',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Slice
const itemSlice = createSlice({
  name: 'item',
  initialState,
  reducers: {
    clearSelectedItem: (state) => {
      state.selectedItem = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch All
    builder
      .addCase(fetchItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItems.fulfilled, (state, action: PayloadAction<ItemResponse>) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by Name
    builder
      .addCase(fetchItemByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItemByName.fulfilled, (state, action: PayloadAction<Item>) => {
        state.loading = false;
        state.selectedItem = action.payload;
      })
      .addCase(fetchItemByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createItem.fulfilled, (state, action: PayloadAction<Item>) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(createItem.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create item';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to create item';
        }
      });

    // Update
    builder
      .addCase(updateItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateItem.fulfilled, (state, action: PayloadAction<Item>) => {
        state.loading = false;
        state.selectedItem = action.payload;
        const index = state.items.findIndex((i) => i.name === action.payload.name);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateItem.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to update item';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to update item';
        }
      });

    // Delete
    builder
      .addCase(deleteItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteItem.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.items = state.items.filter((i) => i.name !== action.payload);
      })
      .addCase(deleteItem.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete item';
        } else {
          state.error = (action.payload as unknown as string) || 'Failed to delete item';
        }
      });
  },
});

export const { clearSelectedItem, clearError } = itemSlice.actions;
export default itemSlice.reducer;
