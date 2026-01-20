// services/integrationLogService.ts

import { api } from '../lib/axios';
import type {
  IntegrationLog,
  IntegrationLogResponse,
  IntegrationLogDetailResponse,
  FetchIntegrationLogParams,
} from '../types/integrationLog';

export const integrationLogService = {
  // 🔹 Get all Integration Logs (with optional pagination and filters)
  getAll: async (params?: FetchIntegrationLogParams): Promise<IntegrationLogResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.source) queryParams.append('source', params.source);
    if (params?.transaction_number)
      queryParams.append('transaction_number', params.transaction_number);
    if (params?.user_id) queryParams.append('user_id', params.user_id);
    if (params?.request_id) queryParams.append('request_id', params.request_id);
    if (params?.document_type) queryParams.append('document_type', params.document_type);
    if (params?.date_from) queryParams.append('date_from', params.date_from);
    if (params?.date_to) queryParams.append('date_to', params.date_to);
    if (params?.ip_address) queryParams.append('ip_address', params.ip_address);
    if (params?.request_method)
      queryParams.append('request_method', params.request_method);
    if (params?.response_status)
      queryParams.append('response_status', params.response_status.toString());

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/integration-logs?${queryString}`
      : '/api/v1/integration-logs';

    const response = await api.get<IntegrationLogResponse>(url);
    return response.data;
  },

  // 🔹 Get Integration Log detail by ID
  getById: async (id: string): Promise<IntegrationLog> => {
    const { data } = await api.get<IntegrationLogDetailResponse>(
      `/api/v1/integration-logs/${id}`
    );
    return data.data;
  },
};