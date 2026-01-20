// hooks/useUserPermission.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userPermissionService } from '../services/userPermissionService';
import type {
  UserPermissionRequest,
  UserPermission,
  FetchUserPermissionParams,
} from '../types/userPermission';

// =============================
// 🔹 Query Keys
// =============================
export const userPermissionKeys = {
  all: ['userPermissions'] as const,
  lists: () => [...userPermissionKeys.all, 'list'] as const,
  list: (params?: FetchUserPermissionParams) =>
    [...userPermissionKeys.lists(), params] as const,
  details: () => [...userPermissionKeys.all, 'detail'] as const,
  detail: (name: string) => [...userPermissionKeys.details(), name] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useUserPermissions = (params?: FetchUserPermissionParams) => {
  return useQuery({
    queryKey: userPermissionKeys.list(params),
    queryFn: () => userPermissionService.getAll(params),
  });
};

export const useUserPermission = (name: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: userPermissionKeys.detail(name),
    queryFn: () => userPermissionService.getByName(name),
    enabled: !!name && enabled,
  });
};

// =============================
// 🔹 Mutation Hooks
// =============================

export const useCreateUserPermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<UserPermissionRequest>) =>
      userPermissionService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userPermissionKeys.lists() });
    },
  });
};

export const useUpdateUserPermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, payload }: { name: string; payload: Partial<UserPermission> }) =>
      userPermissionService.update(name, payload),

    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: userPermissionKeys.detail(name) });
      queryClient.invalidateQueries({ queryKey: userPermissionKeys.lists() });
    },
  });
};

export const useDeleteUserPermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => userPermissionService.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userPermissionKeys.lists() });
    },
  });
};