// hooks/usePJP.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pjpService } from '../services/pjpService';
import type { PJPRequest, PJP, FetchPJPParams } from '../types/pjp';

// =============================
// 🔹 Query Keys
// =============================
export const pjpKeys = {
  all: ['pjps'] as const,
  lists: () => [...pjpKeys.all, 'list'] as const,
  list: (params?: FetchPJPParams) => [...pjpKeys.lists(), params] as const,
  details: () => [...pjpKeys.all, 'detail'] as const,
  detail: (id: string) => [...pjpKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const usePJPs = (params?: FetchPJPParams) => {
  return useQuery({
    queryKey: pjpKeys.list(params),
    queryFn: () => pjpService.getAll(params),
  });
};

export const usePJP = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: pjpKeys.detail(id),
    queryFn: () => pjpService.getById(id),
    enabled: !!id && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreatePJP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<PJPRequest>) => pjpService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pjpKeys.lists() });
    },
  });
};

export const useUpdatePJP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<PJP> }) =>
      pjpService.update(id, payload),

    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: pjpKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: pjpKeys.lists() });
    },
  });
};

export const useDeletePJP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => pjpService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pjpKeys.lists() });
    },
  });
};
