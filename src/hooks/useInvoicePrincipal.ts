// hooks/useInvoicePrincipal.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoicePrincipalService } from '../services/invoicePrincipalService';
import type {
  InvoicePrincipalRequest,
  InvoicePrincipal,
  FetchInvoicePrincipalParams,
} from '../types/invoicePrincipal';

// =============================
// 🔹 Query Keys
// =============================
export const invoicePrincipalKeys = {
  all: ['invoicePrincipals'] as const,
  lists: () => [...invoicePrincipalKeys.all, 'list'] as const,
  list: (params?: FetchInvoicePrincipalParams) =>
    [...invoicePrincipalKeys.lists(), params] as const,
  details: () => [...invoicePrincipalKeys.all, 'detail'] as const,
  detail: (name: string) => [...invoicePrincipalKeys.details(), name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useInvoicePrincipals = (params?: FetchInvoicePrincipalParams) => {
  return useQuery({
    queryKey: invoicePrincipalKeys.list(params),
    queryFn: () => invoicePrincipalService.getAll(params),
  });
};

export const useInvoicePrincipal = (name: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: invoicePrincipalKeys.detail(name),
    queryFn: () => invoicePrincipalService.getByName(name),
    enabled: !!name && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateInvoicePrincipal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<InvoicePrincipalRequest>) =>
      invoicePrincipalService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoicePrincipalKeys.lists() });
    },                                              
  });
};

export const useUpdateInvoicePrincipal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<InvoicePrincipal> }) =>
      invoicePrincipalService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: invoicePrincipalKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: invoicePrincipalKeys.lists() });
    },
  });
};

export const useDeleteInvoicePrincipal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: number) => invoicePrincipalService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoicePrincipalKeys.lists() });
    },
  });
};