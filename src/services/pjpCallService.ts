// services/pjpCallService.ts

import { api } from '../lib/axios';
import type {
  PJPCall,
  PJPCallResponse,
  PJPCallDetailResponse,
  PJPCallRequest,
  FetchPJPCallParams,
} from '../types/pjpCall';

export const pjpCallService = {
  // 🔹 Get all PJP Calls (with optional pagination and filters)
  getAll: async (params?: FetchPJPCallParams): Promise<PJPCallResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.branch_ref) queryParams.append('branch_ref', params.branch_ref);
    if (params?.customer_ref) queryParams.append('customer_ref', params.customer_ref);
    if (params?.permanent_journey_plan_id)
      queryParams.append(
        'permanent_journey_plan_id',
        params.permanent_journey_plan_id.toString()
      );
    if (params?.permanent_journey_plan_stop_id)
      queryParams.append(
        'permanent_journey_plan_stop_id',
        params.permanent_journey_plan_stop_id.toString()
      );
    if (params?.is_quotation_created !== undefined)
      queryParams.append('is_quotation_created', params.is_quotation_created.toString());
    if (params?.check_in_date_from)
      queryParams.append('check_in_date_from', params.check_in_date_from);
    if (params?.check_in_date_to)
      queryParams.append('check_in_date_to', params.check_in_date_to);

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/permanent-journey-plan-calls?${queryString}`
      : '/api/v1/permanent-journey-plan-calls';

    const response = await api.get<PJPCallResponse>(url);
    return response.data;
  },

  // 🔹 Get PJP Call detail by ID
  getById: async (id: string): Promise<PJPCall> => {
    const { data } = await api.get<PJPCallDetailResponse>(
      `/api/v1/permanent-journey-plan-calls/${id}`
    );
    return data.data;
  },

  // 🔹 Create new PJP Call
  create: async (payload: Partial<PJPCallRequest>): Promise<PJPCall> => {
    const { data } = await api.post<{
      code: number;
      data: PJPCall;
      message: string;
      status: string;
    }>('/api/v1/permanent-journey-plan-calls', payload);
    return data.data;
  },

  // 🔹 Update PJP Call by ID
  update: async (id: string, payload: Partial<PJPCall>): Promise<PJPCall> => {
    const { data } = await api.put<{
      code: number;
      data: PJPCall;
      message: string;
      status: string;
    }>(`/api/v1/permanent-journey-plan-calls/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete PJP Call by ID
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/permanent-journey-plan-calls/${id}`);
  },
};