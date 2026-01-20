// services/priceListService.ts

import { api } from '../lib/axios';
import type {
  PriceList,
  PriceListResponse,
  PriceListDetailResponse,
  PriceListRequest,
  FetchPriceListParams,
} from '../types/priceList';

export const priceListService = {
  // 🔹 Get all price lists (with optional pagination and filters)
  getAll: async (params?: FetchPriceListParams): Promise<PriceListResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) {
      queryParams.append('page', params.page.toString());
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.name) {
      queryParams.append('name', params.name);
    }
    if (params?.enabled !== undefined) {
      queryParams.append('enabled', params.enabled.toString());
    }
    if (params?.currency) {
      queryParams.append('currency', params.currency);
    }
    if (params?.buying !== undefined) {
      queryParams.append('buying', params.buying.toString());
    }
    if (params?.selling !== undefined) {
      queryParams.append('selling', params.selling.toString());
    }
    if (params?.division_head) {
      queryParams.append('division_head', params.division_head);
    }
    if (params?.division_channel) {
      queryParams.append('division_channel', params.division_channel);
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/price-lists?${queryString}` : '/api/v1/price-lists';

    const response = await api.get<PriceListResponse>(url);
    return response.data;
  },

  // 🔹 Get price list detail by name
  getByName: async (name: string): Promise<PriceList> => {
    const { data } = await api.get<PriceListDetailResponse>(`/api/v1/price-lists/${name}`);
    return data.data;
  },

  // 🔹 Create new price list
  create: async (payload: Partial<PriceListRequest>): Promise<PriceList> => {
    const { data } = await api.post<{
      code: number;
      data: PriceList;
      message: string;
      status: string;
    }>('/api/v1/price-lists', payload);
    return data.data;
  },

  // 🔹 Update existing price list
  update: async (name: string, payload: Partial<PriceList>): Promise<PriceList> => {
    const { data } = await api.put<{
      code: number;
      data: PriceList;
      message: string;
      status: string;
    }>(`/api/v1/price-lists/${name}`, payload);
    return data.data;
  },

  // 🔹 Delete price list
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/price-lists/${name}`);
  },
};