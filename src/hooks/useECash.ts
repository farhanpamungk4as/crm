// hooks/useECash.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { eCashService } from '../services/eCashService';
import type {
  ECashRequest,
  ECashUpdateRequest,
  FetchECashParams,
} from '../types/eCash';

// =============================
// 🔹 Query Keys
// =============================
export const eCashKeys = {
  all: ['eCashes'] as const,
  lists: () => [...eCashKeys.all, 'list'] as const,
  list: (params?: FetchECashParams) => [...eCashKeys.lists(), params] as const,
  details: () => [...eCashKeys.all, 'detail'] as const,
  detail: (id: number) => [...eCashKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useECashes = (params?: FetchECashParams) => {
  return useQuery({
    queryKey: eCashKeys.list(params),
    queryFn: () => eCashService.getAll(params),
  });
};

export const useECash = (id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: eCashKeys.detail(id),
    queryFn: () => eCashService.getByName(id),
    enabled: !!id && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateECash = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<ECashRequest>) => eCashService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eCashKeys.lists() });
    },
  });
};

export const useUpdateECash = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ECashUpdateRequest> }) =>
      eCashService.update(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: eCashKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: eCashKeys.lists() });
    },
  });
};

export const useDeleteECash = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => eCashService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eCashKeys.lists() });
    },
  });
};