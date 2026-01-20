// services/returnRequestService.ts

import { api } from '../lib/axios';
import type {
  ReturnRequest,
  ReturnRequestResponse,
  ReturnRequestDetailResponse,
  ReturnRequestRequest,
  FetchReturnRequestParams,
} from '../types/returnRequest';

export const returnRequestService = {
  // 🔹 Get all Return Requests (with optional pagination and filters)
  getAll: async (params?: FetchReturnRequestParams): Promise<ReturnRequestResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.customer) queryParams.append('customer', params.customer);
    if (params?.salesman) queryParams.append('salesman', params.salesman);
    if (params?.branch) queryParams.append('branch', params.branch);
    if (params?.division) queryParams.append('division', params.division);
    if (params?.transaction_date_from)
      queryParams.append('transaction_date_from', params.transaction_date_from);
    if (params?.transaction_date_to)
      queryParams.append('transaction_date_to', params.transaction_date_to);
    if (params?.docstatus_id !== undefined)
      queryParams.append('docstatus_id', params.docstatus_id.toString());
    if (params?.approval_level !== undefined)
      queryParams.append('approval_level', params.approval_level.toString());
    if (params?.name) queryParams.append('name', params.name);

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/return-requests?${queryString}`
      : '/api/v1/return-requests';

    const response = await api.get<ReturnRequestResponse>(url);
    return response.data;
  },

  // 🔹 Get Return Request detail by ID
  getById: async (id: string): Promise<ReturnRequest> => {
    const { data } = await api.get<ReturnRequestDetailResponse>(
      `/api/v1/return-requests/${id}`
    );
    return data.data;
  },

  // 🔹 Create new Return Request
  create: async (payload: Partial<ReturnRequestRequest>): Promise<ReturnRequest> => {
    const { data } = await api.post<{
      code: number;
      data: ReturnRequest;
      message: string;
      status: string;
    }>('/api/v1/return-requests', payload);
    return data.data;
  },

  // 🔹 Update Return Request by ID
  update: async (id: string, payload: Partial<ReturnRequest>): Promise<ReturnRequest> => {
    const { data } = await api.put<{
      code: number;
      data: ReturnRequest;
      message: string;
      status: string;
    }>(`/api/v1/return-requests/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete Return Request by ID
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/return-requests/${id}`);
  },

  // 🔹 Submit Return Request by ID
  submit: async (id: string): Promise<ReturnRequest> => {
    const { data } = await api.post<{
      code: number;
      data: ReturnRequest;
      message: string;
      status: string;
    }>(`/api/v1/return-requests/${id}/submit`);
    return data.data;
  },

  cancel: async (id: string): Promise<ReturnRequest> => {
    const { data } = await api.post<{
      code: number;
      data: ReturnRequest;
      message: string;
      status: string;
    }>(`/api/v1/return-requests/${id}/cancel`);
    return data.data;
  },
};