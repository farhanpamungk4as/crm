import { api } from '../lib/axios';
import type { Item, FetchItemParams, ItemResponse, ItemRequest } from '../types/item';

export const itemService = {
  // 🔹 Get all items (with pagination)
  getAll: async (params?: FetchItemParams): Promise<ItemResponse> => {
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
    
        const queryString = queryParams.toString();
        const url = queryString ? `/api/v1/items?${queryString}` : '/api/v1/items';
        
        const response = await api.get<ItemResponse>(url);
        return response.data;
      },

  // 🔹 Get item detail by name or code
  getByName: async (name: string): Promise<Item> => {
    const { data } = await api.get<{ code: number; data: Item; message: string; status: string }>(
      `/api/v1/items/${name}`
    );
    return data.data;
  },

  // 🔹 Create new item
  create: async (payload: Partial<ItemRequest>): Promise<Item> => {
    const { data } = await api.post<{ code: number; data: Item; message: string; status: string }>(
      '/api/v1/items',
      payload
    );
    return data.data;
  },

  // 🔹 Update existing item
  update: async (name: string, payload: Partial<Item>): Promise<Item> => {
    const { data } = await api.put<{ code: number; data: Item; message: string; status: string }>(
      `/api/v1/items/${name}`,
      payload
    );
    return data.data;
  },

  // 🔹 Delete item
  delete: async (name: string): Promise<{ code: number; message: string; status: string }> => {
    const { data } = await api.delete<{ code: number; message: string; status: string }>(
      `/api/v1/items/${name}`
    );
    return data;
  },
};
