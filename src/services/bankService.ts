// services/bankService.ts
import { api } from '../lib/axios';
import type { Bank, FetchBanksParams, BankResponse } from '../types/bank';

export const bankService = {
  getAll: async (params?: FetchBanksParams): Promise<BankResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params?.name) {
      queryParams.append('name', params.name);
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.page) {
      queryParams.append('page', params.page.toString());
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/banks?${queryString}` : '/api/v1/banks';
    
    const response = await api.get<BankResponse>(url);
    return response.data;
  },

  getByName: async (name: string): Promise<Bank> => {
    const { data } = await api.get<{ code: number; data: Bank; message: string; status: string }>(
      `/api/v1/banks/${name}`
    );
    return data.data;
  },

  create: async (payload: Partial<Bank>): Promise<Bank> => {
    const { data } = await api.post<{ code: number; data: Bank; message: string; status: string }>(
      '/api/v1/banks',
      payload
    );
    return data.data;
  },

  delete: async (name: string): Promise<{ code: number; message: string; status: string }> => {
    const { data } = await api.delete<{ code: number; message: string; status: string }>(
      `/api/v1/banks/${name}`
    );
    return data;
  },

  update: async (name: string, payload: Partial<Bank>): Promise<Bank> => {
    const { data } = await api.put<{ code: number; data: Bank; message: string; status: string }>(
      `/api/v1/banks/${name}`,
      payload
    );
    return data.data;
  },
};