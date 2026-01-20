// hooks/useActivityLog.ts

import { useQuery } from '@tanstack/react-query';
import { activityLogService } from '../services/activityLogService';
import type { FetchActivityLogParams } from '../types/activityLog';

// =============================
// 🔹 Query Keys
// =============================
export const activityLogKeys = {
  all: ['activityLogs'] as const,
  lists: () => [...activityLogKeys.all, 'list'] as const,
  list: (params?: FetchActivityLogParams) => [...activityLogKeys.lists(), params] as const,
  details: () => [...activityLogKeys.all, 'detail'] as const,
  detail: (id: string) => [...activityLogKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useActivityLogs = (params?: FetchActivityLogParams) => {
  return useQuery({
    queryKey: activityLogKeys.list(params),
    queryFn: () => activityLogService.getAll(params),
  });
};

export const useActivityLog = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: activityLogKeys.detail(id),
    queryFn: () => activityLogService.getById(id),
    enabled: !!id && enabled,
  });
};