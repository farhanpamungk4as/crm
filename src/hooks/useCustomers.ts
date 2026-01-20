// hooks/useCustomer.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../services/customerService';
import type { CustomerRequest, Customer, FetchCustomerParams } from '../types/customer';

// =============================
// 🔹 Query Keys
// =============================
export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params?: FetchCustomerParams) => [...customerKeys.lists(), params] as const,
  details: () => [...customerKeys.all, 'detail'] as const,
  detail: (name: string) => [...customerKeys.details(), name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useCustomers = (params?: FetchCustomerParams) => {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customerService.getAll(params),
  });
};

export const useCustomer = (name: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: customerKeys.detail(name),
    queryFn: () => customerService.getByName(name),
    enabled: !!name && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<CustomerRequest>) => customerService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<CustomerRequest> }) =>
      customerService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: customerKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};

export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => customerService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
};