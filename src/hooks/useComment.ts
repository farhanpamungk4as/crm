// hooks/useComment.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { commentService } from '../services/commentService';
import type { CommentRequest, Comment, FetchCommentParams } from '../types/comment';

// =============================
// 🔹 Query Keys
// =============================
export const commentKeys = {
  all: ['comments'] as const,
  lists: () => [...commentKeys.all, 'list'] as const,
  list: (params?: FetchCommentParams) => [...commentKeys.lists(), params] as const,
  details: () => [...commentKeys.all, 'detail'] as const,
  detail: (id: string) => [...commentKeys.details(), id] as const,
  byEntity: (entityType: string, entityRef: string) =>
    [...commentKeys.all, 'entity', entityType, entityRef] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useComments = (params?: FetchCommentParams) => {
  return useQuery({
    queryKey: commentKeys.list(params),
    queryFn: () => commentService.getAll(params),
  });
};

export const useComment = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: commentKeys.detail(id),
    queryFn: () => commentService.getById(id),
    enabled: !!id && enabled,
  });
};

export const useEntityComments = (
  entityType: string,
  entityRef: string,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: commentKeys.byEntity(entityType, entityRef),
    queryFn: () => commentService.getAll({ entity_type: entityType, entity_ref: entityRef }),
    enabled: !!entityType && !!entityRef && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<CommentRequest>) => commentService.create(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: commentKeys.lists() });
      // Invalidate specific entity comments
      if (data.entity_type && data.entity_ref) {
        queryClient.invalidateQueries({
          queryKey: commentKeys.byEntity(data.entity_type, data.entity_ref),
        });
      }
    },
  });
};

export const useUpdateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Comment> }) =>
      commentService.update(id, payload),

    onSuccess: (data, { id }) => {
      queryClient.invalidateQueries({ queryKey: commentKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: commentKeys.lists() });
      // Invalidate specific entity comments
      if (data.entity_type && data.entity_ref) {
        queryClient.invalidateQueries({
          queryKey: commentKeys.byEntity(data.entity_type, data.entity_ref),
        });
      }
    },
  });
};

export const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => commentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: commentKeys.lists() });
    },
  });
};