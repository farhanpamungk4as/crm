import { api } from '../lib/axios';
import type { Branch, FetchBranchesParams, BranchResponse, AddBranch } from '../types/branch';

export const branchService = {
  getAll: async (params?: FetchBranchesParams): Promise<BranchResponse> => {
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
      if (params?.code) {
        queryParams.append('code', params.code);
      }
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/branches?${queryString}` : '/api/v1/branches';
    
    const response = await api.get<BranchResponse>(url);
    return response.data;
  },

  getByName: async (name: string): Promise<Branch> => {
    const { data } = await api.get<{ code: number; data: Branch; message: string; status: string }>(`/api/v1/branches/${name}`);
    return data.data; // Extract branch object dari response
  },

  create: async (payload: Partial<AddBranch>): Promise<AddBranch> => {
    const { data } = await api.post<{ code: number; data: Branch; message: string; status: string }>(
      '/api/v1/branches',
      payload
    );
    return data.data; // sesuai struktur API kamu
  },

  delete: async (name: string): Promise<{ code: number; message: string; status: string }> => {
    const { data } = await api.delete<{ code: number; message: string; status: string }>(
      `/api/v1/branches/${name}`
    );
    return data;
  },

  update: async (name: string, payload: Partial<Branch>): Promise<Branch> => {
  const { data } = await api.put<{ code: number; data: Branch; message: string; status: string }>(
    `/api/v1/branches/${name}`,
    payload
  );
  return data.data; // sesuai struktur API kamu
},



};
