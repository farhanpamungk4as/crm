// services/invoicePrincipalService.ts

import { api } from '../lib/axios';
import type {
  InvoicePrincipal,
  InvoicePrincipalResponse,
  InvoicePrincipalDetailResponse,
  InvoicePrincipalRequest,
  FetchInvoicePrincipalParams,
} from '../types/invoicePrincipal';

export const invoicePrincipalService = {
  // 🔹 Get all invoice principals (with optional pagination and filters)
  getAll: async (params?: FetchInvoicePrincipalParams): Promise<InvoicePrincipalResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) {
      queryParams.append('page', params.page.toString());
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.from_date) {
      queryParams.append('from_date', params.from_date);
    }
    if (params?.to_date) {
      queryParams.append('to_date', params.to_date);
    }
    if (params?.branch_ref) {
      queryParams.append('branch_ref', params.branch_ref);
    }
    if (params?.customer_ref) {
      queryParams.append('customer_ref', params.customer_ref);
    }
    if (params?.division_ref) {
      queryParams.append('division_ref', params.division_ref);
    }
    if (params?.name) {
      queryParams.append('name', params.name);
    }

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/invoice-principals?${queryString}`
      : '/api/v1/invoice-principals';

    const response = await api.get<InvoicePrincipalResponse>(url);
    return response.data;
  },

  // 🔹 Get invoice principal detail by name
  getByName: async (name: string): Promise<InvoicePrincipal> => {
    const { data } = await api.get<InvoicePrincipalDetailResponse>(
      `/api/v1/invoice-principals/${name}`
    );
    return data.data;
  },

  // 🔹 Create new invoice principal
  create: async (payload: Partial<InvoicePrincipalRequest>): Promise<InvoicePrincipal> => {
    const { data } = await api.post<{
      code: number;
      data: InvoicePrincipal;
      message: string;
      status: string;
    }>('/api/v1/invoice-principals', payload);
    return data.data;
  },

  // 🔹 Update existing invoice principal
  update: async (name: string, payload: Partial<InvoicePrincipal>): Promise<InvoicePrincipal> => {
    const { data } = await api.put<{
      code: number;
      data: InvoicePrincipal;
      message: string;
      status: string;
    }>(`/api/v1/invoice-principals/${name}`, payload);
    return data.data;
  },

  // 🔹 Delete invoice principal
  delete: async (name: number): Promise<void> => {
    await api.delete(`/api/v1/invoice-principals/${name}`);
  },
};