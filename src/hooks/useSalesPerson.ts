// hooks/useSalesPerson.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salesPersonService } from '../services/salesPersonService';
import type {
  SalesPersonRequest,
  SalesPerson,
  FetchSalesPersonParams,
} from '../types/salesPerson';

// =============================
// 🔹 Query Keys
// =============================
export const salesPersonKeys = {
  all: ['salesPersons'] as const,
  lists: () => [...salesPersonKeys.all, 'list'] as const,
  list: (params?: FetchSalesPersonParams) => [...salesPersonKeys.lists(), params] as const,
  details: () => [...salesPersonKeys.all, 'detail'] as const,
  detail: (name: string) => [...salesPersonKeys.details(), name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useSalesPersons = (params?: FetchSalesPersonParams) => {
  return useQuery({
    queryKey: salesPersonKeys.list(params),
    queryFn: () => salesPersonService.getAll(params),
  });
};

export const useSalesPerson = (name: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: salesPersonKeys.detail(name),
    queryFn: () => salesPersonService.getByName(name),
    enabled: !!name && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateSalesPerson = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<SalesPersonRequest>) => salesPersonService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesPersonKeys.lists() });
    },
  });
};

export const useUpdateSalesPerson = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<SalesPerson> }) =>
      salesPersonService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: salesPersonKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: salesPersonKeys.lists() });
    },
  });
};

export const useDeleteSalesPerson = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => salesPersonService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesPersonKeys.lists() });
    },
  });
};