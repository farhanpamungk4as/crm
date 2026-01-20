// services/itemPriceService.ts

import { api } from '../lib/axios';
import type {
  ItemPrice,
  ItemPriceResponse,
  ItemPriceDetailResponse,
  ItemPriceRequest,
  FetchItemPriceParams,
} from '../types/itemPrice';

export const itemPriceService = {
  // 🔹 Get all item prices (with optional pagination and filters)
  getAll: async (params?: FetchItemPriceParams): Promise<ItemPriceResponse> => {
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
    if (params?.item_ref) {
      queryParams.append('item_ref', params.item_ref);
    }
    if (params?.item_name) {
      queryParams.append('item_name', params.item_name);
    }
    if (params?.price_list) {
      queryParams.append('price_list', params.price_list);
    }
    if (params?.selling !== undefined) {
      queryParams.append('selling', params.selling.toString());
    }
    if (params?.currency) {
      queryParams.append('currency', params.currency);
    }
    if (params?.uom) {
      queryParams.append('uom', params.uom);
    }
    if (params?.valid_from) {
      queryParams.append('valid_from', params.valid_from);
    }
    if (params?.as_of) {
      queryParams.append('as_of', params.as_of);
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/item-prices?${queryString}` : '/api/v1/item-prices';

    const response = await api.get<ItemPriceResponse>(url);
    return response.data;
  },

  // 🔹 Get item price detail by name
  getByName: async (name: string): Promise<ItemPrice> => {
    const { data } = await api.get<ItemPriceDetailResponse>(`/api/v1/item-prices/${name}`);
    return data.data;
  },

  // 🔹 Create new item price
  create: async (payload: Partial<ItemPriceRequest>): Promise<ItemPrice> => {
    const { data } = await api.post<{
      code: number;
      data: ItemPrice;
      message: string;
      status: string;
    }>('/api/v1/item-prices', payload);
    return data.data;
  },

  // 🔹 Update existing item price
  update: async (name: string, payload: Partial<ItemPrice>): Promise<ItemPrice> => {
    const { data } = await api.put<{
      code: number;
      data: ItemPrice;
      message: string;
      status: string;
    }>(`/api/v1/item-prices/${name}`, payload);
    return data.data;
  },

  // 🔹 Delete item price
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/item-prices/${name}`);
  },

  // 🔹 Get rate by parameters (price_list, item_ref, uom, as_of)
  getRate: async (params: {
    price_list: string;
    item_ref: string;
    uom: string;
    as_of?: string;
  }): Promise<{ rate: number; data: any }> => {
    const queryParams = new URLSearchParams();
    queryParams.append('price_list', params.price_list);
    queryParams.append('item_ref', params.item_ref);
    queryParams.append('uom', params.uom);
    if (params.as_of) {
      queryParams.append('as_of', params.as_of);
    }

    const response = await api.get<{
      code: number;
      status: string;
      message: string;
      data: {
        as_of: string;
        item_ref: string;
        price_list: string;
        rate: number;
        uom: string;
      };
    }>(`/api/v1/item-prices/get-rate?${queryParams.toString()}`);
    
    return {
      rate: response.data.data.rate,
      data: response.data.data,
    };
  },
};