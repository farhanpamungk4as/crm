// hooks/useBankAccounts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bankAccountService } from '../services/bankAccountService';
import type { FetchBankAccountsParams } from '../types/bankAccount';

// Query keys
export const bankAccountKeys = {
  all: ['bankAccounts'] as const,
  lists: () => [...bankAccountKeys.all, 'list'] as const,
  list: (params?: FetchBankAccountsParams) => [...bankAccountKeys.lists(), params] as const,
  detail: (name: string) => [...bankAccountKeys.all, 'detail', name] as const,
};

// Hooks
export const useBankAccounts = (params?: FetchBankAccountsParams) => {
  return useQuery({
    queryKey: bankAccountKeys.list(params),
    queryFn: () => bankAccountService.getAll(params),
  });
};

export const useBankAccount = (name: string) => {
  return useQuery({
    queryKey: bankAccountKeys.detail(name),
    queryFn: () => bankAccountService.getByName(name),
    enabled: !!name,
  });
};

export const useCreateBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bankAccountService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bankAccountKeys.all });
    },
  });
};

export const useUpdateBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<any> }) =>
      bankAccountService.update(name, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: bankAccountKeys.all });
      queryClient.invalidateQueries({ queryKey: bankAccountKeys.detail(variables.name) });
    },
  });
};

export const useDeleteBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bankAccountService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bankAccountKeys.all });
    },
  });
};