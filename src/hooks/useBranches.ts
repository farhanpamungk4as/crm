// hooks/useBranches.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { branchService } from '../services/branchService';

// Query keys
export const branchKeys = {
  all: ['branches'] as const,
  detail: (id: string) => ['branches', id] as const,
};

// Hooks
export const useBranches = () => {
  return useQuery({
    queryKey: branchKeys.all,
    queryFn: () => branchService.getAll,
  });
};

export const useBranch = (name: string) => {
  return useQuery({
    queryKey: branchKeys.detail(name),
    queryFn: () => branchService.getByName(name),
    enabled: !!name,
  });
};