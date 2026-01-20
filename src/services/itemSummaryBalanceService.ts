// services/itemSummaryBalanceService.ts

import { api } from '../lib/axios';
import type {
  ItemSummaryBalance,
  ItemSummaryBalanceResponse,
  ItemSummaryBalanceDetailResponse,
  ItemSummaryBalanceRequest,
  FetchItemSummaryBalanceParams,
} from '../types/itemSummaryBalance';

export const itemSummaryBalanceService = {
  // 🔹 Get all Item Summary Balances (with optional pagination and filters)
  getAll: async (
    params?: FetchItemSummaryBalanceParams
  ): Promise<ItemSummaryBalanceResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.warehouse_ref) queryParams.append('warehouse_ref', params.warehouse_ref);
    if (params?.item_ref) queryParams.append('item_ref', params.item_ref);
    if (params?.uom_ref) queryParams.append('uom_ref', params.uom_ref);
    if (params?.has_stock !== undefined)
      queryParams.append('has_stock', params.has_stock.toString());
    if (params?.min_actual_qty !== undefined)
      queryParams.append('min_actual_qty', params.min_actual_qty.toString());
    if (params?.max_actual_qty !== undefined)
      queryParams.append('max_actual_qty', params.max_actual_qty.toString());

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/item-summary-balances?${queryString}`
      : '/api/v1/item-summary-balances';

    const response = await api.get<ItemSummaryBalanceResponse>(url);
    return response.data;
  },

  // 🔹 Get Item Summary Balance detail by ID
  getById: async (id: string): Promise<ItemSummaryBalance> => {
    const { data } = await api.get<ItemSummaryBalanceDetailResponse>(
      `/api/v1/item-summary-balances/${id}`
    );
    return data.data;
  },

  // 🔹 Create new Item Summary Balance
  create: async (
    payload: Partial<ItemSummaryBalanceRequest>
  ): Promise<ItemSummaryBalance> => {
    const { data } = await api.post<{
      code: number;
      data: ItemSummaryBalance;
      message: string;
      status: string;
    }>('/api/v1/item-summary-balances', payload);
    return data.data;
  },

  // 🔹 Update Item Summary Balance by ID
  update: async (
    id: string,
    payload: Partial<ItemSummaryBalance>
  ): Promise<ItemSummaryBalance> => {
    const { data } = await api.put<{
      code: number;
      data: ItemSummaryBalance;
      message: string;
      status: string;
    }>(`/api/v1/item-summary-balances/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete Item Summary Balance by ID
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/item-summary-balances/${id}`);
  },
};