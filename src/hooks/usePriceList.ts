// hooks/usePriceList.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { priceListService } from '../services/priceListService';
import type { PriceListRequest, PriceList, FetchPriceListParams } from '../types/priceList';

// =============================
// 🔹 Query Keys
// =============================
export const priceListKeys = {
  all: ['priceLists'] as const,
  lists: () => [...priceListKeys.all, 'list'] as const,
  list: (params?: FetchPriceListParams) => [...priceListKeys.lists(), params] as const,
  details: () => [...priceListKeys.all, 'detail'] as const,
  detail: (name: string) => [...priceListKeys.details(), name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const usePriceLists = (params?: FetchPriceListParams) => {
  return useQuery({
    queryKey: priceListKeys.list(params),
    queryFn: () => priceListService.getAll(params),
  });
};

export const usePriceList = (name: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: priceListKeys.detail(name),
    queryFn: () => priceListService.getByName(name),
    enabled: !!name && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreatePriceList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<PriceListRequest>) => priceListService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.lists() });
    },
  });
};

export const useUpdatePriceList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<PriceList> }) =>
      priceListService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: priceListKeys.lists() });
    },
  });
};

export const useDeletePriceList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => priceListService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: priceListKeys.lists() });
    },
  });
};