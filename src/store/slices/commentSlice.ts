// store/slices/commentSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { commentService } from '../../services/commentService';
import type {
  Comment,
  CommentResponse,
  FetchCommentParams,
  CommentRequest,
} from '../../types/comment';

interface CommentState {
  comments: Comment[];
  selectedComment: Comment | null;
  pagination: {
    total: number;
    limit?: number;
    page?: number;
    total_pages?: number;
  } | null;
  loading: boolean;
  error: string | null;
}

const initialState: CommentState = {
  comments: [],
  selectedComment: null,
  pagination: null,
  loading: false,
  error: null,
};

// =======================================
// 🔹 Async Thunks
// =======================================

// Get all
export const fetchComments = createAsyncThunk(
  'comment/fetchComments',
  async (params: FetchCommentParams = {}, { rejectWithValue }) => {
    try {
      const response = await commentService.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch Comments'
      );
    }
  }
);

// Get by ID
export const fetchCommentById = createAsyncThunk(
  'comment/fetchCommentById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await commentService.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch Comment');
    }
  }
);

// Create
export const createComment = createAsyncThunk(
  'comment/createComment',
  async (payload: Partial<CommentRequest>, { rejectWithValue }) => {
    try {
      const createdComment = await commentService.create(payload);
      return createdComment;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to create Comment',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// Update by ID
export const updateComment = createAsyncThunk(
  'comment/updateComment',
  async (
    { id, payload }: { id: string; payload: Partial<Comment> },
    { rejectWithValue }
  ) => {
    try {
      const updatedComment = await commentService.update(id, payload);
      return updatedComment;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to update Comment';
      return rejectWithValue(message);
    }
  }
);

// Delete by ID
export const deleteComment = createAsyncThunk(
  'comment/deleteComment',
  async (id: string, { rejectWithValue }) => {
    try {
      await commentService.delete(id);
      return id;
    } catch (error: any) {
      const errResponse = error?.response?.data || {
        message: error?.message || 'Failed to delete Comment',
      };
      return rejectWithValue(errResponse);
    }
  }
);

// =======================================
// 🔹 Slice Definition
// =======================================

const commentSlice = createSlice({
  name: 'comment',
  initialState,
  reducers: {
    clearSelectedComment: (state) => {
      state.selectedComment = null;
    },
    clearCommentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchComments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.loading = false;
        state.comments = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch by ID
    builder
      .addCase(fetchCommentById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCommentById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedComment = action.payload;
      })
      .addCase(fetchCommentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create
    builder
      .addCase(createComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createComment.fulfilled, (state, action) => {
        state.loading = false;
        state.comments.unshift(action.payload); // Add to beginning
      })
      .addCase(createComment.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to create Comment';
        } else {
          state.error = (action.payload as string) || 'Failed to create Comment';
        }
      });

    // Update by ID
    builder
      .addCase(updateComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateComment.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedComment = action.payload;

        const index = state.comments.findIndex((c) => c.id === action.payload.id);
        if (index !== -1) {
          state.comments[index] = action.payload;
        }
      })
      .addCase(updateComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete by ID
    builder
      .addCase(deleteComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.loading = false;
        state.comments = state.comments.filter(
          (c: any) => c.id !== parseInt(action.payload)
        );
      })
      .addCase(deleteComment.rejected, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          const payload = action.payload as { message?: string; error?: string };
          state.error = payload.error || payload.message || 'Failed to delete Comment';
        } else {
          state.error = (action.payload as string) || 'Failed to delete Comment';
        }
      });
  },
});

export const { clearSelectedComment, clearCommentError } = commentSlice.actions;
export default commentSlice.reducer;