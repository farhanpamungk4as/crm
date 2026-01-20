// services/salesPersonService.ts

import { api } from '../lib/axios';
import type {
  SalesPerson,
  SalesPersonResponse,
  SalesPersonDetailResponse,
  SalesPersonRequest,
  FetchSalesPersonParams,
} from '../types/salesPerson';

export const salesPersonService = {
  // 🔹 Get all sales persons (with optional pagination and filters)
  getAll: async (params?: FetchSalesPersonParams): Promise<SalesPersonResponse> => {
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
    if (params?.branch_code) {
      queryParams.append('branch_code', params.branch_code);
    }
    if (params?.department) {
      queryParams.append('department', params.department);
    }
    if (params?.sales_person_ref) {
      queryParams.append('sales_person_ref', params.sales_person_ref);
    }
    if (params?.stock_status) {
      queryParams.append('stock_status', params.stock_status);
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/sales-persons?${queryString}` : '/api/v1/sales-persons';

    const response = await api.get<SalesPersonResponse>(url);
    return response.data;
  },

  // 🔹 Get sales person detail by name
  getByName: async (name: string): Promise<SalesPerson> => {
    const { data } = await api.get<SalesPersonDetailResponse>(`/api/v1/sales-persons/${name}`);
    return data.data;
  },

  // 🔹 Create new sales person
  create: async (payload: Partial<SalesPersonRequest>): Promise<SalesPerson> => {
    const { data } = await api.post<{
      code: number;
      data: SalesPerson;
      message: string;
      status: string;
    }>('/api/v1/sales-persons', payload);
    return data.data;
  },

  // 🔹 Update existing sales person (must include all fields from GET)
  update: async (name: string, payload: Partial<SalesPerson>): Promise<SalesPerson> => {
    const { data } = await api.put<{
      code: number;
      data: SalesPerson;
      message: string;
      status: string;
    }>(`/api/v1/sales-persons/${name}`, payload);
    return data.data;
  },

  // 🔹 Delete sales person
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/sales-persons/${name}`);
  },
};