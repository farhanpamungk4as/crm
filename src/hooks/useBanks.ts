// hooks/useBanks.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bankService } from '../services/bankService';
import type { FetchBanksParams } from '../types/bank';

// Query keys
export const bankKeys = {
  all: ['banks'] as const,
  lists: () => [...bankKeys.all, 'list'] as const,
  list: (params?: FetchBanksParams) => [...bankKeys.lists(), params] as const,
  detail: (name: string) => [...bankKeys.all, 'detail', name] as const,
};

// Hooks
export const useBanks = (params?: FetchBanksParams) => {
  return useQuery({
    queryKey: bankKeys.list(params),
    queryFn: () => bankService.getAll(params),
  });
};

export const useBank = (name: string) => {
  return useQuery({
    queryKey: bankKeys.detail(name),
    queryFn: () => bankService.getByName(name),
    enabled: !!name,
  });
};

export const useCreateBank = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bankService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bankKeys.all });
    },
  });
};

export const useUpdateBank = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<any> }) =>
      bankService.update(name, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: bankKeys.all });
      queryClient.invalidateQueries({ queryKey: bankKeys.detail(variables.name) });
    },
  });
};

export const useDeleteBank = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bankService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bankKeys.all });
    },
  });
};