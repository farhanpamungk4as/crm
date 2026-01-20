// hooks/useItemUoms.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { itemUomService } from '../services/uomService';
import type { FetchItemUomsParams } from '../types/uom';

// Query keys
export const itemUomKeys = {
  all: ['itemUoms'] as const,
  lists: () => [...itemUomKeys.all, 'list'] as const,
  list: (params?: FetchItemUomsParams) => [...itemUomKeys.lists(), params] as const,
  detail: (name: string) => [...itemUomKeys.all, 'detail', name] as const,
};

// Hooks
export const useItemUoms = (params?: FetchItemUomsParams) => {
  return useQuery({
    queryKey: itemUomKeys.list(params),
    queryFn: () => itemUomService.getAll(params),
  });
};

export const useItemUom = (name: string) => {
  return useQuery({
    queryKey: itemUomKeys.detail(name),
    queryFn: () => itemUomService.getByName(name),
    enabled: !!name,
  });
};

export const useCreateItemUom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: itemUomService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemUomKeys.all });
    },
  });
};

export const useUpdateItemUom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<any> }) =>
      itemUomService.update(name, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: itemUomKeys.all });
      queryClient.invalidateQueries({ queryKey: itemUomKeys.detail(variables.name) });
    },
  });
};

export const useDeleteItemUom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: itemUomService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemUomKeys.all });
    },
  });
};