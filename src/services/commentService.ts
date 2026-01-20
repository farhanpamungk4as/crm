// services/commentService.ts

import { api } from '../lib/axios';
import type {
  Comment,
  CommentResponse,
  CommentDetailResponse,
  CommentRequest,
  FetchCommentParams,
} from '../types/comment';

export const commentService = {
  // 🔹 Get all Comments (with optional pagination and filters)
  getAll: async (params?: FetchCommentParams): Promise<CommentResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.entity_type) queryParams.append('entity_type', params.entity_type);
    if (params?.entity_ref) queryParams.append('entity_ref', params.entity_ref);


    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/comments?${queryString}` : '/api/v1/comments';

    const response = await api.get<CommentResponse>(url);
    return response.data;
  },

  // 🔹 Get Comment detail by ID
  getById: async (id: string): Promise<Comment> => {
    const { data } = await api.get<CommentDetailResponse>(`/api/v1/comments/${id}`);
    return data.data;
  },

  // 🔹 Create new Comment
  create: async (payload: Partial<CommentRequest>): Promise<Comment> => {
    const { data } = await api.post<{
      code: number;
      data: Comment;
      message: string;
      status: string;
    }>('/api/v1/comments', payload);
    return data.data;
  },

  // 🔹 Update Comment by ID
  update: async (id: string, payload: Partial<Comment>): Promise<Comment> => {
    const { data } = await api.put<{
      code: number;
      data: Comment;
      message: string;
      status: string;
    }>(`/api/v1/comments/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete Comment by ID
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/comments/${id}`);
  },
};