import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { itemService } from '../services/itemService';
import type { Item, ItemRequest } from '../types/item';

// =============================
// 🔹 Query Keys
// =============================
export const itemKeys = {
  all: ['items'] as const,
  detail: (name: string) => ['items', name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useItems = () => {
  return useQuery({
    queryKey: itemKeys.all,
    queryFn: () => itemService.getAll,
  });
};

export const useItem = (name: string) => {
  return useQuery({
    queryKey: itemKeys.detail(name),
    queryFn: () => itemService.getByName(name),
    enabled: !!name,
  });
};

// =============================
// 🔹 Mutation Hooks (optional)
// =============================

export const useCreateItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<ItemRequest>) => itemService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.all });
    },
  });
};

export const useUpdateItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<Item> }) =>
      itemService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: itemKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: itemKeys.all });
    },
  });
};

export const useDeleteItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => itemService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.all });
    },
  });
};
