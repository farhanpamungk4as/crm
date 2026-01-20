// services/quotationService.ts

import { api } from '../lib/axios';
import type {
  Quotation,
  QuotationResponse,
  QuotationDetailResponse,
  QuotationRequest,
  FetchQuotationParams,
} from '../types/quotation';

export const quotationService = {
  // 🔹 Get all quotations (with optional pagination and filters)
  getAll: async (params?: FetchQuotationParams): Promise<QuotationResponse> => {
    // ✅ BUILD query string manually dengan support array
    const queryParts: string[] = [];

    // Helper function untuk handle setiap param
    const addParam = (key: string, value: any) => {
      if (value === null || value === undefined) return;

      // ✅ Handle array values (untuk _in operators seperti branch_in)
      if (Array.isArray(value)) {
        value.forEach(v => {
          if (v !== null && v !== undefined) {
            queryParts.push(`${key}=${encodeURIComponent(v)}`);
          }
        });
      } 
      // Handle date fields yang perlu quote
      else if (key === 'from_date' || key === 'to_date') {
        queryParts.push(`${key}="${encodeURIComponent(value)}"`);
      }
      // Handle normal values
      else {
        queryParts.push(`${key}=${encodeURIComponent(value)}`);
      }
    };

    // ✅ Process semua params (otomatis handle array dan non-array)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        addParam(key, value);
      });
    }

    const queryString = queryParts.join('&');
    const url = queryString ? `/api/v1/quotations?${queryString}` : '/api/v1/quotations';

    console.log('🔍 Final URL:', url); // ✅ DEBUG

    const response = await api.get<QuotationResponse>(url);
    return response.data;
  },

  // 🔹 Get quotation detail by name
  getByName: async (id: number): Promise<Quotation> => {
    const { data } = await api.get<QuotationDetailResponse>(`/api/v1/quotations/${id}`);
    return data.data;
  },

  // 🔹 Create new quotation
  create: async (payload: Partial<QuotationRequest>): Promise<Quotation> => {
    const { data } = await api.post<{
      code: number;
      data: Quotation;
      message: string;
      status: string;
    }>('/api/v1/quotations', payload);
    return data.data;
  },

  // 🔹 Update existing quotation (must include all fields from GET)
  update: async (id: number, payload: Partial<Quotation>): Promise<Quotation> => {
    const { data } = await api.put<{
      code: number;
      data: Quotation;
      message: string;
      status: string;
    }>(`/api/v1/quotations/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete quotation
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/quotations/${id}`);
  },

  // 🔹 Submit single quotation
  submit: async (id: number): Promise<void> => {
    await api.patch(`/api/v1/quotations/${id}/submit`);
  },

  // 🔹 Bulk submit quotations
  bulkSubmit: async (ids: number[]): Promise<any> => {
    const { data } = await api.post('/api/v1/quotations/bulk-submit', { ids });
    return data; // Returns: { results: [{ id, status, error? }] }
  },

  // 🔹 Partial proceed quotation
  partialProceed: async (id: number): Promise<void> => {
    await api.post('/api/v1/quotations/partial-proceed', { id });
  },

  // 🔹 Bulk partial proceed quotations
  bulkPartialProceed: async (ids: number[]): Promise<any> => {
    const { data } = await api.post('/api/v1/quotations/bulk-partial-proceed', { ids });
    return data; // Returns: { code, status, message, data: [{ id, status, error? }] }
  },

  // 🔹 Bulk ready to sync
  bulkReadyToSync: async (ids: number[]): Promise<any> => {
    const { data } = await api.post('/api/v1/quotations/bulk-ready-to-sync', { ids });
    return data;
  }
};