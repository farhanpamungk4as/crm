// services/salesTaxesAndChargesService.ts

import { api } from '../lib/axios';
import type {
  SalesTaxesAndCharges,
  SalesTaxesAndChargesResponse,
  SalesTaxesAndChargesDetailResponse,
  SalesTaxesAndChargesRequest,
  FetchSalesTaxesAndChargesParams,
} from '../types/salesTaxesAndCharges';

export const salesTaxesAndChargesService = {
  // 🔹 Get all sales taxes and charges (with optional pagination and filters)
  getAll: async (
    params?: FetchSalesTaxesAndChargesParams
  ): Promise<SalesTaxesAndChargesResponse> => { 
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
    if (params?.company) {
      queryParams.append('company', params.company);
    }

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/sales-taxes-and-charges?${queryString}`
      : '/api/v1/sales-taxes-and-charges';

    const response = await api.get<SalesTaxesAndChargesResponse>(url);
    return response.data;
  },

  // 🔹 Get sales taxes and charges detail by name
  getByName: async (name: string): Promise<SalesTaxesAndCharges> => {
    const { data } = await api.get<SalesTaxesAndChargesDetailResponse>(
      `/api/v1/sales-taxes-and-charges/${name}`
    );
    return data.data;
  },

  // 🔹 Create new sales taxes and charges
  create: async (payload: Partial<SalesTaxesAndChargesRequest>): Promise<SalesTaxesAndCharges> => {
    const { data } = await api.post<{
      code: number;
      data: SalesTaxesAndCharges;
      message: string;
      status: string;
    }>('/api/v1/sales-taxes-and-charges', payload);
    return data.data;
  },

  // 🔹 Update existing sales taxes and charges
  update: async (
    name: string,
    payload: Partial<SalesTaxesAndCharges>
  ): Promise<SalesTaxesAndCharges> => {
    const { data } = await api.put<{
      code: number;
      data: SalesTaxesAndCharges;
      message: string;
      status: string;
    }>(`/api/v1/sales-taxes-and-charges/${name}`, payload);
    return data.data;
  },

  // 🔹 Delete sales taxes and charges
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/sales-taxes-and-charges/${name}`);
  },
};