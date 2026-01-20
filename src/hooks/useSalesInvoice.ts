// hooks/useSalesInvoice.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salesInvoiceService } from '../services/salesInvoiceService';
import type {
  SalesInvoiceRequest,
  SalesInvoice,
  FetchSalesInvoiceParams,
} from '../types/salesInvoice';

// =============================
// 🔹 Query Keys
// =============================
export const salesInvoiceKeys = {
  all: ['salesInvoices'] as const,
  lists: () => [...salesInvoiceKeys.all, 'list'] as const,
  list: (params?: FetchSalesInvoiceParams) => [...salesInvoiceKeys.lists(), params] as const,
  details: () => [...salesInvoiceKeys.all, 'detail'] as const,
  detail: (name: string) => [...salesInvoiceKeys.details(), name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useSalesInvoices = (params?: FetchSalesInvoiceParams) => {
  return useQuery({
    queryKey: salesInvoiceKeys.list(params),
    queryFn: () => salesInvoiceService.getAll(params),
  });
};

export const useSalesInvoice = (name: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: salesInvoiceKeys.detail(name),
    queryFn: () => salesInvoiceService.getByName(name),
    enabled: !!name && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateSalesInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<SalesInvoiceRequest>) => salesInvoiceService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesInvoiceKeys.lists() });
    },
  });
};

export const useUpdateSalesInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<SalesInvoice> }) =>
      salesInvoiceService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: salesInvoiceKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: salesInvoiceKeys.lists() });
    },
  });
};

export const useDeleteSalesInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => salesInvoiceService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesInvoiceKeys.lists() });
    },
  });
};