// services/stockTakeService.ts

import { api } from '../lib/axios';
import type {
  StockTake,
  StockTakeResponse,
  StockTakeDetailResponse,
  StockTakeRequest,
  FetchStockTakeParams,
} from '../types/stockTake';

export const stockTakeService = {
  // 🔹 Get all Stock Takes (with optional pagination and filters)
  getAll: async (params?: FetchStockTakeParams): Promise<StockTakeResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.division_ref) queryParams.append('division_ref', params.division_ref);
    if (params?.warehouse) queryParams.append('warehouse', params.warehouse);
    if (params?.from_date) queryParams.append('from_date', params.from_date);
    if (params?.to_date) queryParams.append('to_date', params.to_date);
    if (params?.status) queryParams.append('status', params.status);

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/stock-takes?${queryString}`
      : '/api/v1/stock-takes';

    const response = await api.get<StockTakeResponse>(url);
    return response.data;
  },

  // 🔹 Get Stock Take detail by ID/name
  getById: async (id: string): Promise<StockTake> => {
    const { data } = await api.get<StockTakeDetailResponse>(
      `/api/v1/stock-takes/${id}`
    );
    return data.data;
  },

  // 🔹 Create new Stock Take
  create: async (payload: Partial<StockTakeRequest>): Promise<StockTake> => {
    const { data } = await api.post<{
      code: number;
      data: StockTake;
      message: string;
      status: string;
    }>('/api/v1/stock-takes', payload);

    return data.data;
  },
};