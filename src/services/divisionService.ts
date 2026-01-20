import { api } from '../lib/axios';
import type {
  Division,
  DivisionResponse,
  DivisionDetailResponse,
  DivisionRequest,
  FetchDivisionsParams,
} from '../types/division';

export const divisionService = {
  // 🔹 Get all divisions (with optional pagination)
  getAll: async (params?: FetchDivisionsParams): Promise<DivisionResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params?.name) {
      queryParams.append('name', params.name);
    } else {
      if (params?.limit) {
        queryParams.append('limit', params.limit.toString());
      }
      if (params?.page) {
        queryParams.append('page', params.page.toString());
      }
    }
    
    // 🔹 Add new params: sub_channel and parent_division
    if (params?.sub_channel) {
      queryParams.append('sub_channel', params.sub_channel);
    }
    if (params?.parent_division) {
      queryParams.append('parent_division', params.parent_division);
    }

     if (params?.division_head) {
      queryParams.append('division_head', params.division_head);
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/divisions?${queryString}` : '/api/v1/divisions';
    
    const response = await api.get<DivisionResponse>(url);
    return response.data;
  },

  // 🔹 Get division detail by name/code/id
  getByName: async (name: string): Promise<Division> => {
    const { data } = await api.get<DivisionDetailResponse>(`/api/v1/divisions/${name}`);
    return data.data;
  },

  // 🔹 Create new division
  create: async (payload: Partial<DivisionRequest>): Promise<Division> => {
    const { data } = await api.post<{ code: number; data: Division; message: string; status: string }>(
      '/api/v1/divisions',
      payload
    );
    return data.data;
  },

  // 🔹 Update existing division
  update: async (name: string, payload: Partial<Division>): Promise<Division> => {
    const { data } = await api.put<{ code: number; data: Division; message: string; status: string }>(
      `/api/v1/divisions/${name}`,
      payload
    );
    return data.data;
  },

  // 🔹 Delete division
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/divisions/${name}`);
  },
};