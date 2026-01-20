// hooks/useCustomerRegistration.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerRegistrationService } from '../services/customerRegistrationService';
import type {
  CustomerRegistrationRequest,
  CustomerRegistration,
  FetchCustomerRegistrationParams,
} from '../types/customerRegistration';

// =============================
// 🔹 Query Keys
// =============================
export const customerRegistrationKeys = {
  all: ['customerRegistrations'] as const,
  lists: () => [...customerRegistrationKeys.all, 'list'] as const,
  list: (params?: FetchCustomerRegistrationParams) =>
    [...customerRegistrationKeys.lists(), params] as const,
  details: () => [...customerRegistrationKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerRegistrationKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useCustomerRegistrations = (params?: FetchCustomerRegistrationParams) => {
  return useQuery({
    queryKey: customerRegistrationKeys.list(params),
    queryFn: () => customerRegistrationService.getAll(params),
  });
};

export const useCustomerRegistration = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: customerRegistrationKeys.detail(id),
    queryFn: () => customerRegistrationService.getById(id),
    enabled: !!id && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateCustomerRegistration = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<CustomerRegistrationRequest>) =>
      customerRegistrationService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerRegistrationKeys.lists() });
    },
  });
};

export const useUpdateCustomerRegistration = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CustomerRegistration>;
    }) => customerRegistrationService.update(id, payload),

    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: customerRegistrationKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: customerRegistrationKeys.lists() });
    },
  });
};

export const useDeleteCustomerRegistration = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => customerRegistrationService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerRegistrationKeys.lists() });
    },
  });
};