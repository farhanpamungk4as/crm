// hooks/useItemSummaryBalance.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { itemSummaryBalanceService } from '../services/itemSummaryBalanceService';
import type {
  ItemSummaryBalanceRequest,
  ItemSummaryBalance,
  FetchItemSummaryBalanceParams,
} from '../types/itemSummaryBalance';

// =============================
// 🔹 Query Keys
// =============================
export const itemSummaryBalanceKeys = {
  all: ['itemSummaryBalances'] as const,
  lists: () => [...itemSummaryBalanceKeys.all, 'list'] as const,
  list: (params?: FetchItemSummaryBalanceParams) =>
    [...itemSummaryBalanceKeys.lists(), params] as const,
  details: () => [...itemSummaryBalanceKeys.all, 'detail'] as const,
  detail: (id: string) => [...itemSummaryBalanceKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useItemSummaryBalances = (params?: FetchItemSummaryBalanceParams) => {
  return useQuery({
    queryKey: itemSummaryBalanceKeys.list(params),
    queryFn: () => itemSummaryBalanceService.getAll(params),
  });
};

export const useItemSummaryBalance = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: itemSummaryBalanceKeys.detail(id),
    queryFn: () => itemSummaryBalanceService.getById(id),
    enabled: !!id && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateItemSummaryBalance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<ItemSummaryBalanceRequest>) =>
      itemSummaryBalanceService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemSummaryBalanceKeys.lists() });
    },
  });
};

export const useUpdateItemSummaryBalance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ItemSummaryBalance>;
    }) => itemSummaryBalanceService.update(id, payload),

    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: itemSummaryBalanceKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: itemSummaryBalanceKeys.lists() });
    },
  });
};

export const useDeleteItemSummaryBalance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => itemSummaryBalanceService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemSummaryBalanceKeys.lists() });
    },
  });
};