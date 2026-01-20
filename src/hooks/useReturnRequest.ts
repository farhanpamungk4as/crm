// hooks/useReturnRequest.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { returnRequestService } from '../services/returnRequestService';
import type {
  ReturnRequestRequest,
  ReturnRequest,
  FetchReturnRequestParams,
} from '../types/returnRequest';

// =============================
// 🔹 Query Keys
// =============================
export const returnRequestKeys = {
  all: ['returnRequests'] as const,
  lists: () => [...returnRequestKeys.all, 'list'] as const,
  list: (params?: FetchReturnRequestParams) =>
    [...returnRequestKeys.lists(), params] as const,
  details: () => [...returnRequestKeys.all, 'detail'] as const,
  detail: (id: string) => [...returnRequestKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useReturnRequests = (params?: FetchReturnRequestParams) => {
  return useQuery({
    queryKey: returnRequestKeys.list(params),
    queryFn: () => returnRequestService.getAll(params),
  });
};

export const useReturnRequest = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: returnRequestKeys.detail(id),
    queryFn: () => returnRequestService.getById(id),
    enabled: !!id && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateReturnRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<ReturnRequestRequest>) =>
      returnRequestService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: returnRequestKeys.lists() });
    },
  });
};

export const useUpdateReturnRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ReturnRequest> }) =>
      returnRequestService.update(id, payload),

    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: returnRequestKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: returnRequestKeys.lists() });
    },
  });
};

export const useDeleteReturnRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => returnRequestService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: returnRequestKeys.lists() });
    },
  });
};