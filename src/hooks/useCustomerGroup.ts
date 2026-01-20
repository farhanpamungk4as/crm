// hooks/useCustomerGroup.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerGroupService } from '../services/customerGroupService';
import type {
  CustomerGroupRequest,
  CustomerGroup,
  FetchCustomerGroupParams,
} from '../types/customerGroup';

// =============================
// 🔹 Query Keys
// =============================
export const customerGroupKeys = {
  all: ['customerGroups'] as const,
  lists: () => [...customerGroupKeys.all, 'list'] as const,
  list: (params?: FetchCustomerGroupParams) =>
    [...customerGroupKeys.lists(), params] as const,
  details: () => [...customerGroupKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerGroupKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useCustomerGroups = (params?: FetchCustomerGroupParams) => {
  return useQuery({
    queryKey: customerGroupKeys.list(params),
    queryFn: () => customerGroupService.getAll(params),
  });
};

export const useCustomerGroup = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: customerGroupKeys.detail(id),
    queryFn: () => customerGroupService.getById(id),
    enabled: !!id && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateCustomerGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<CustomerGroupRequest>) =>
      customerGroupService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerGroupKeys.lists() });
    },
  });
};

export const useUpdateCustomerGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CustomerGroup> }) =>
      customerGroupService.update(id, payload),

    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: customerGroupKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: customerGroupKeys.lists() });
    },
  });
};

export const useDeleteCustomerGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => customerGroupService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerGroupKeys.lists() });
    },
  });
};