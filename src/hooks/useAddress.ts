// hooks/useAddress.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addressService } from '../services/addressService';
import type { AddressRequest, Address, FetchAddressParams } from '../types/address';

// =============================
// 🔹 Query Keys
// =============================
export const addressKeys = {
  all: ['addresses'] as const,
  lists: () => [...addressKeys.all, 'list'] as const,
  list: (params?: FetchAddressParams) => [...addressKeys.lists(), params] as const,
  details: () => [...addressKeys.all, 'detail'] as const,
  detail: (id: string) => [...addressKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useAddresses = (params?: FetchAddressParams) => {
  return useQuery({
    queryKey: addressKeys.list(params),
    queryFn: () => addressService.getAll(params),
  });
};

export const useAddress = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: addressKeys.detail(id),
    queryFn: () => addressService.getById(id),
    enabled: !!id && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<AddressRequest>) => addressService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressKeys.lists() });
    },
  });
};

export const useUpdateAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Address> }) =>
      addressService.update(id, payload),

    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: addressKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: addressKeys.lists() });
    },
  });
};

export const useDeleteAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => addressService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressKeys.lists() });
    },
  });
};