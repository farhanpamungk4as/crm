// hooks/useQuotation.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quotationService } from '../services/quotationService';
import type { QuotationRequest, Quotation, FetchQuotationParams } from '../types/quotation';

// =============================
// 🔹 Query Keys
// =============================
export const quotationKeys = {
  all: ['quotations'] as const,
  lists: () => [...quotationKeys.all, 'list'] as const,
  list: (params?: FetchQuotationParams) => [...quotationKeys.lists(), params] as const,
  details: () => [...quotationKeys.all, 'detail'] as const,
  detail: (id: number) => [...quotationKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useQuotations = (params?: FetchQuotationParams) => {
  return useQuery({
    queryKey: quotationKeys.list(params),
    queryFn: () => quotationService.getAll(params),
  });
};

export const useQuotation = (id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: quotationKeys.detail(id),
    queryFn: () => quotationService.getByName(id),
    enabled: !!id && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateQuotation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<QuotationRequest>) => quotationService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quotationKeys.lists() });
    },
  });
};

export const useUpdateQuotation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Quotation> }) =>
      quotationService.update(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: quotationKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: quotationKeys.lists() });
    },
  });
};

export const useDeleteQuotation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => quotationService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quotationKeys.lists() });
    },
  });
};