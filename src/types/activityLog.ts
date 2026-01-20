// types/activityLog.ts

export interface ActivityLog {
  id: number;
  action: string;
  module: string;
  record_id?: string;
  user_id?: string;
  user_name?: string;
  user_role?: string;
  ip_address: string;
  user_agent: string;
  request_method: string;
  request_url: string;
  old_values?: any;
  new_values?: any;
  description: string;
  status: string;
  created_at: string;
}

export interface ActivityLogPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchActivityLogParams {
  page?: number;
  limit?: number;
  user_id?: string;
  user_name?: string;
  module?: string;
  action?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  ip_address?: string;
  request_method?: string;
}

export interface ActivityLogResponse {
  code: number;
  data: ActivityLog[];
  message: string;
  pagination: ActivityLogPagination;
  status: string;
}

export interface ActivityLogDetailResponse {
  code: number;
  status: string;
  message: string;
  data: ActivityLog;
}

export interface ActivityLogState {
  activityLogs: ActivityLog[];
  pagination: ActivityLogPagination | null;
  selectedActivityLog: ActivityLog | null;
  loading: boolean;
  error: string | null;
}