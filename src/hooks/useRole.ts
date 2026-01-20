import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roleService } from '../services/roleService';
import type { RoleRequest, Role } from '../types/role';

export const roleKeys = {
  all: ['roles'] as const,
  detail: (name: string) => ['roles', name] as const,
};

export const useRoles = () => {
  return useQuery({
    queryKey: roleKeys.all,
    queryFn: () => roleService.getAll,
  });
};

export const useRole = (name: string) => {
  return useQuery({
    queryKey: roleKeys.detail(name),
    queryFn: () => roleService.getByName(name),
    enabled: !!name,
  });
};

export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RoleRequest) => roleService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all });
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<Role> }) =>
      roleService.update(name, payload),
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: roleKeys.all });
    },
  });
};

export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => roleService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all });
    },
  });
};
