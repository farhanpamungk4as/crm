// services/eCashService.ts

import { api } from '../lib/axios';
import type {
  ECash,
  ECashResponse,
  ECashDetailResponse,
  ECashRequest,
  ECashUpdateRequest,
  FetchECashParams,
} from '../types/eCash';

export const eCashService = {
  // 🔹 Get all e-cashes (with optional pagination and filters)
  getAll: async (params?: FetchECashParams): Promise<ECashResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) {
      queryParams.append('page', params.page.toString());
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.from_date) {
      queryParams.append('from_date', params.from_date);
    }
    if (params?.to_date) {
      queryParams.append('to_date', params.to_date);
    }
    if (params?.name) {
      queryParams.append('name', params.name);
    }
    if (params?.branch_ref) {
      queryParams.append('branch_code', params.branch_ref);
    }
     if (params?.branch_code) {
      queryParams.append('branch_code', params.branch_code);
    }
    if (params?.docstatus_id) {
      queryParams.append('docstatus_id', params.docstatus_id.toString());
    }
    
    if (params?.collector_ref) {
      queryParams.append('collector_ref', params.collector_ref);
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/e-cashes?${queryString}` : '/api/v1/e-cashes';

    const response = await api.get<ECashResponse>(url);
    return response.data;
  },

  // 🔹 Get e-cash detail by name
  getByName: async (id: number): Promise<ECash> => {
    const { data } = await api.get<ECashDetailResponse>(`/api/v1/e-cashes/${id}`);
    return data.data;
  },

  // 🔹 Create new e-cash
  create: async (payload: Partial<ECashRequest>): Promise<ECash> => {
    const { data } = await api.post<{ code: number; data: ECash; message: string; status: string }>(
      '/api/v1/e-cashes',
      payload
    );
    return data.data;
  },

  // 🔹 Update existing e-cash
  update: async (id: number, payload: Partial<ECashUpdateRequest>): Promise<ECash> => {
    const { data } = await api.put<{ code: number; data: ECash; message: string; status: string }>(
      `/api/v1/e-cashes/${id}`,
      payload
    );
    return data.data;
  },

  // 🔹 Delete e-cash
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/e-cashes/${id}`);
  },
  
  submit: async (id: number): Promise<ECash> => {
    const { data } = await api.patch<{ code: number; data: ECash; message: string; status: string }>(
      `/api/v1/e-cashes/${id}/submit`
    );
    return data.data;
  },

  cancel: async (id: number): Promise<ECash> => {
    const { data } = await api.patch<{ code: number; data: ECash; message: string; status: string }>(
      `/api/v1/e-cashes/${id}/cancel`
    );
    return data.data;
  },
};