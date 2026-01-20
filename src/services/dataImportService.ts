// services/dataImportService.ts

import { api } from '../lib/axios';
import type {
  DataImport,
  DataImportResponse,
  DataImportDetailResponse,
  FetchDataImportParams,
  DataImportJobResponse,
  DataImportJobStatus,
  UploadDataImportRequest,
  StartImportRequest,
} from '../types/dataImport';

export const dataImportService = {
  // 🔹 Get all Data Imports (with optional pagination and filters)
  getAll: async (params?: FetchDataImportParams): Promise<DataImportResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.import_type) queryParams.append('import_type', params.import_type);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.created_by) queryParams.append('created_by', params.created_by);
    if (params?.date_from) queryParams.append('date_from', params.date_from);
    if (params?.date_to) queryParams.append('date_to', params.date_to);

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/data-imports?${queryString}`
      : '/api/v1/data-imports';

    const response = await api.get<DataImportResponse>(url);
    return response.data;
  },

  // 🔹 Get Data Import detail by ID
  getById: async (id: string): Promise<DataImport> => {
    const { data } = await api.get<DataImportDetailResponse>(
      `/api/v1/data-imports/${id}`
    );
    return data.data;
  },

  // 🔹 Upload file for Quotation import
  uploadQuotation: async (file: File): Promise<DataImportJobResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await api.post<DataImportJobResponse>(
      '/api/v1/data-imports/quotations',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data;
  },

  // 🔹 Upload file for E-Cash import
  uploadECash: async (file: File): Promise<DataImportJobResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await api.post<DataImportJobResponse>(
      '/api/v1/data-imports/e-cashes',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data;
  },

  // 🔹 Upload file for PJP import
  uploadPJP: async (file: File): Promise<DataImportJobResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await api.post<DataImportJobResponse>(
      '/api/v1/data-imports/pjps',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data;
  },

  // 🔹 Start import job
  startImport: async (jobId: string): Promise<DataImportJobResponse> => {
    const { data } = await api.post<DataImportJobResponse>(
      `/api/v1/data-imports/start/${jobId}`
    );
    return data;
  },

  // 🔹 Get import job status
  getJobStatus: async (jobId: string): Promise<DataImportJobStatus> => {
    const { data } = await api.get<{
      code: number;
      status: string;
      message: string;
      data: DataImportJobStatus;
    }>(`/api/v1/data-imports/status/${jobId}`);
    return data.data;
  },

  // 🔹 Cancel import job
  cancelImport: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/data-imports/${id}`);
  },

   downloadQuotationTemplate: async (): Promise<Blob> => {
    const response = await api.get('/api/v1/data-imports/templates/quotation', {
      responseType: 'blob',
    });
    return response.data;
  },

  // 🔹 Download E-Cash template
  downloadECashTemplate: async (): Promise<Blob> => {
    const response = await api.get('/api/v1/data-imports/templates/e-cash', {
      responseType: 'blob',
    });
    return response.data;
  },

  // 🔹 Download PJP template
  downloadPJPTemplate: async (): Promise<Blob> => {
    const response = await api.get('/api/v1/data-imports/templates/pjp', {
      responseType: 'blob',
    });
    return response.data;
  },
};