// hooks/useSalesTaxesAndCharges.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salesTaxesAndChargesService } from '../services/salesTaxesAndChargesService';
import type {
  SalesTaxesAndChargesRequest,
  SalesTaxesAndCharges,
  FetchSalesTaxesAndChargesParams,
} from '../types/salesTaxesAndCharges';

// =============================
// 🔹 Query Keys
// =============================
export const salesTaxesAndChargesKeys = {
  all: ['salesTaxesAndCharges'] as const,
  lists: () => [...salesTaxesAndChargesKeys.all, 'list'] as const,
  list: (params?: FetchSalesTaxesAndChargesParams) =>
    [...salesTaxesAndChargesKeys.lists(), params] as const,
  details: () => [...salesTaxesAndChargesKeys.all, 'detail'] as const,
  detail: (name: string) => [...salesTaxesAndChargesKeys.details(), name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useSalesTaxesAndCharges = (params?: FetchSalesTaxesAndChargesParams) => {
  return useQuery({
    queryKey: salesTaxesAndChargesKeys.list(params),
    queryFn: () => salesTaxesAndChargesService.getAll(params),
  });
};

export const useSalesTaxesAndChargesDetail = (name: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: salesTaxesAndChargesKeys.detail(name),
    queryFn: () => salesTaxesAndChargesService.getByName(name),
    enabled: !!name && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateSalesTaxesAndCharges = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<SalesTaxesAndChargesRequest>) =>
      salesTaxesAndChargesService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesTaxesAndChargesKeys.lists() });
    },
  });
};

export const useUpdateSalesTaxesAndCharges = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<SalesTaxesAndCharges> }) =>
      salesTaxesAndChargesService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: salesTaxesAndChargesKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: salesTaxesAndChargesKeys.lists() });
    },
  });
};

export const useDeleteSalesTaxesAndCharges = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => salesTaxesAndChargesService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesTaxesAndChargesKeys.lists() });
    },
  });
};