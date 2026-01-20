// services/salesInvoiceService.ts

import { api } from '../lib/axios';
import type {
  SalesInvoice,
  SalesInvoiceResponse,
  SalesInvoiceDetailResponse,
  SalesInvoiceRequest,
  FetchSalesInvoiceParams,
} from '../types/salesInvoice';

export const salesInvoiceService = {
  // 🔹 Get all sales invoices (with optional pagination and filters)
  getAll: async (params?: FetchSalesInvoiceParams): Promise<SalesInvoiceResponse> => {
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
    if (params?.customer) {
      queryParams.append('customer', params.customer);
    }
    if (params?.branch) {
      queryParams.append('branch', params.branch);
    }
    if (params?.status) {
      queryParams.append('status', params.status);
    }
    if (params?.from_date) {
      queryParams.append('from_date', params.from_date);
    }
    if (params?.to_date) {
      queryParams.append('to_date', params.to_date);
    }
    if (params?.search) {
      queryParams.append('search', params.search);
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/sales-invoices?${queryString}` : '/api/v1/sales-invoices';

    const response = await api.get<SalesInvoiceResponse>(url);
    return response.data;
  },

  // 🔹 Get sales invoice detail by name
  getByName: async (name: string): Promise<SalesInvoice> => {
    const { data } = await api.get<SalesInvoiceDetailResponse>(`/api/v1/sales-invoices/${name}`);
    return data.data;
  },

  // 🔹 Create new sales invoice
  create: async (payload: Partial<SalesInvoiceRequest>): Promise<SalesInvoice> => {
    const { data } = await api.post<{
      code: number;
      data: SalesInvoice;
      message: string;
      status: string;
    }>('/api/v1/sales-invoices', payload);
    return data.data;
  },

  // 🔹 Update existing sales invoice (must include all fields from GET)
  update: async (name: string, payload: Partial<SalesInvoice>): Promise<SalesInvoice> => {
    const { data } = await api.put<{
      code: number;
      data: SalesInvoice;
      message: string;
      status: string;
    }>(`/api/v1/sales-invoices/${name}`, payload);
    return data.data;
  },

  // 🔹 Delete sales invoice
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/sales-invoices/${name}`);
  },
};