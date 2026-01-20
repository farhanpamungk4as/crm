// services/pjpService.ts

import { api } from '../lib/axios';
import type {
  PJP,
  PJPResponse,
  PJPDetailResponse,
  PJPRequest,
  FetchPJPParams,
} from '../types/pjp';

export interface BulkSubmitPJPResponse {
  results: Array<{
    id: number;
    status: 'success' | 'failed';
    error?: string;
  }>;
}

export const pjpService = {
  // 🔹 Get all PJPs (with optional pagination and filters)
  getAll: async (params?: FetchPJPParams): Promise<PJPResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.offset) queryParams.append('offset', params.offset.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.from_date) queryParams.append('from_date', params.from_date);
    if (params?.to_date) queryParams.append('to_date', params.to_date);
    if (params?.branch_ref) queryParams.append('branch_ref', params.branch_ref);
    if (params?.customer_ref) queryParams.append('customer_ref', params.customer_ref);
    if (params?.division_ref) queryParams.append('division_ref', params.division_ref);
    if (params?.salesman_ref) queryParams.append('salesman_ref', params.salesman_ref);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.docstatus !== undefined && params?.docstatus !== null) {
      queryParams.append('docstatus', params.docstatus.toString());
    }

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/permanent-journey-plans?${queryString}`
      : '/api/v1/permanent-journey-plans';

    const response = await api.get<PJPResponse>(url);
    return response.data;
  },

  // 🔹 Get PJP detail by ID
  getById: async (id: string): Promise<PJP> => {
    const { data } = await api.get<PJPDetailResponse>(
      `/api/v1/permanent-journey-plans/${id}`
    );
    return data.data;
  },

  // 🔹 Create new PJP
  create: async (payload: Partial<PJPRequest>): Promise<PJP> => {
    const { data } = await api.post<{
      code: number;
      data: PJP;
      message: string;
      status: string;
    }>('/api/v1/permanent-journey-plans', payload);

    return data.data;
  },

  // 🔹 Update PJP by ID
  update: async (id: string, payload: Partial<PJP>): Promise<PJP> => {
    const { data } = await api.put<{
      code: number;
      data: PJP;
      message: string;
      status: string;
    }>(`/api/v1/permanent-journey-plans/${id}`, payload);

    return data.data;
  },

  // 🔹 Delete PJP by ID
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/permanent-journey-plans/${id}`);
  },

  submit: async (id: number): Promise<void> => {
    await api.patch(`/api/v1/permanent-journey-plans/${id}/submit`);
  },

  bulkSubmit: async (ids: number[]): Promise<BulkSubmitPJPResponse> => {
  const { data } = await api.patch<{
    code: number;
    status: string;
    message: string;
    data: Array<{
      id: number;
      status: string;
      error?: string;
    }>;
  }>('/api/v1/permanent-journey-plans/bulk-submit', { ids });
  
  // ✅ Transform backend response ke format BulkSubmitPJPResponse
  return {
    results: data.data.map((item) => ({
      id: item.id,
      status: item.status === 'submitted' ? 'success' : 'failed',
      error: item.error
    }))
  };
},
};
