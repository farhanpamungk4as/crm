// services/customerService.ts

import { api } from '../lib/axios';
import type {
  Customer,
  CustomerResponse,
  CustomerDetailResponse,
  CustomerRequest,
  FetchCustomerParams,
} from '../types/customer';

export const customerService = {
  // 🔹 Get all customers (with optional pagination)
  getAll: async (params?: FetchCustomerParams): Promise<CustomerResponse> => {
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
    const url = queryString ? `/api/v1/customers?${queryString}` : '/api/v1/customers';
    
    const response = await api.get<CustomerResponse>(url);
    return response.data;
  },

  // 🔹 Get customer detail by name
  getByName: async (name: string): Promise<Customer> => {
    const { data } = await api.get<CustomerDetailResponse>(`/api/v1/customers/${name}`);
    return data.data;
  },

  // 🔹 Create new customer
  create: async (payload: Partial<CustomerRequest>): Promise<Customer> => {
    const { data } = await api.post<{ code: number; data: Customer; message: string; status: string }>(
      '/api/v1/customers',
      payload
    );
    return data.data;
  },

  // 🔹 Update existing customer
  update: async (name: string, payload: Partial<CustomerRequest>): Promise<Customer> => {
    const { data } = await api.put<{ code: number; data: Customer; message: string; status: string }>(
      `/api/v1/customers/${name}`,
      payload
    );
    return data.data;
  },

  // 🔹 Delete customer
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/customers/${name}`);
  },
};