// hooks/useIntegrationLog.ts

import { useQuery } from '@tanstack/react-query';
import { integrationLogService } from '../services/integrationLogService';
import type { FetchIntegrationLogParams } from '../types/integrationLog';

// =============================
// 🔹 Query Keys
// =============================
export const integrationLogKeys = {
  all: ['integrationLogs'] as const,
  lists: () => [...integrationLogKeys.all, 'list'] as const,
  list: (params?: FetchIntegrationLogParams) =>
    [...integrationLogKeys.lists(), params] as const,
  details: () => [...integrationLogKeys.all, 'detail'] as const,
  detail: (id: string) => [...integrationLogKeys.details(), id] as const,
};

// =============================
// 🔹 Query Hooks
// =============================

export const useIntegrationLogs = (params?: FetchIntegrationLogParams) => {
  return useQuery({
    queryKey: integrationLogKeys.list(params),
    queryFn: () => integrationLogService.getAll(params),
  });
};

export const useIntegrationLog = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: integrationLogKeys.detail(id),
    queryFn: () => integrationLogService.getById(id),
    enabled: !!id && enabled,
  });
};