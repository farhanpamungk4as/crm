// services/activityLogService.ts

import { api } from '../lib/axios';
import type {
  ActivityLog,
  ActivityLogResponse,
  ActivityLogDetailResponse,
  FetchActivityLogParams,
} from '../types/activityLog';

export const activityLogService = {
  // 🔹 Get all Activity Logs (with optional pagination and filters)
  getAll: async (params?: FetchActivityLogParams): Promise<ActivityLogResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.user_id) queryParams.append('user_id', params.user_id);
    if (params?.user_name) queryParams.append('user_name', params.user_name);
    if (params?.module) queryParams.append('module', params.module);
    if (params?.action) queryParams.append('action', params.action);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.date_from) queryParams.append('date_from', params.date_from);
    if (params?.date_to) queryParams.append('date_to', params.date_to);
    if (params?.ip_address) queryParams.append('ip_address', params.ip_address);
    if (params?.request_method)
      queryParams.append('request_method', params.request_method);

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/activity-logs?${queryString}`
      : '/api/v1/activity-logs';

    const response = await api.get<ActivityLogResponse>(url);
    return response.data;
  },

  // 🔹 Get Activity Log detail by ID
  getById: async (id: string): Promise<ActivityLog> => {
    const { data } = await api.get<ActivityLogDetailResponse>(
      `/api/v1/activity-logs/${id}`
    );
    return data.data;
  },
};