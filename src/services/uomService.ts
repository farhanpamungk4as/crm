// services/itemUomService.ts
import { api } from '../lib/axios';
import type { ItemUom, FetchItemUomsParams, ItemUomResponse } from '../types/uom';

export const itemUomService = {
  getAll: async (params?: FetchItemUomsParams): Promise<ItemUomResponse> => {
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
    const url = queryString ? `/api/v1/uoms?${queryString}` : '/api/v1/uoms';
    
    const response = await api.get<ItemUomResponse>(url);
    return response.data;
  },

  getByName: async (name: string): Promise<ItemUom> => {
    const { data } = await api.get<{ code: number; data: ItemUom; message: string; status: string }>(
      `/api/v1/uoms/${name}`
    );
    return data.data;
  },

  create: async (payload: Partial<ItemUom>): Promise<ItemUom> => {
    const { data } = await api.post<{ code: number; data: ItemUom; message: string; status: string }>(
      '/api/v1/uoms',
      payload
    );
    return data.data;
  },

  delete: async (name: string): Promise<{ code: number; message: string; status: string }> => {
    const { data } = await api.delete<{ code: number; message: string; status: string }>(
      `/api/v1/uoms/${name}`
    );
    return data;
  },

  update: async (name: string, payload: Partial<ItemUom>): Promise<ItemUom> => {
    const { data } = await api.put<{ code: number; data: ItemUom; message: string; status: string }>(
      `/api/v1/uoms/${name}`,
      payload
    );
    return data.data;
  },
};