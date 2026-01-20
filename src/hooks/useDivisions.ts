import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { divisionService } from '../services/divisionService';
import type { DivisionRequest, Division } from '../types/division';

// =============================
// 🔹 Query Keys
// =============================
export const divisionKeys = {
  all: ['divisions'] as const,
  detail: (name: string) => ['divisions', name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useDivisions = () => {
  return useQuery({
    queryKey: divisionKeys.all,
    queryFn: () => divisionService.getAll(),
  });
};

export const useDivision = (name: string) => {
  return useQuery({
    queryKey: divisionKeys.detail(name),
    queryFn: () => divisionService.getByName(name),
    enabled: !!name,
  });
};

// =============================
// 🔹 Mutation Hooks (optional but useful)
// =============================

export const useCreateDivision = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DivisionRequest) => divisionService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: divisionKeys.all });
    },
  });
};

export const useUpdateDivision = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<Division> }) =>
      divisionService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: divisionKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: divisionKeys.all });
    },
  });
};

export const useDeleteDivision = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => divisionService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: divisionKeys.all });
    },
  });
};
