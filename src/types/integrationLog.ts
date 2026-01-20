// types/integrationLog.ts

export interface IntegrationLog {
  id: number;
  source: string;
  transaction_number: string;
  request_method: string;
  request_url: string;
  request_headers: any;
  request_body: any;
  response_status?: number;
  response_headers?: any;
  response_body?: any;
  error_message?: string;
  user_id?: string;
  request_id?: string;
  document_type?: string;
  ip_address?: string;
  duration_ms?: number;
  retry_count?: number;
  created_at: string;
  updated_at?: string;
}

export interface IntegrationLogPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchIntegrationLogParams {
  page?: number;
  limit?: number;
  source?: string;
  transaction_number?: string;
  user_id?: string;
  request_id?: string;
  document_type?: string;
  date_from?: string;
  date_to?: string;
  ip_address?: string;
  request_method?: string;
  response_status?: number;
}

export interface IntegrationLogResponse {
  code: number;
  data: IntegrationLog[];
  message: string;
  pagination: IntegrationLogPagination;
  status: string;
}

export interface IntegrationLogDetailResponse {
  code: number;
  status: string;
  message: string;
  data: IntegrationLog;
}

export interface IntegrationLogState {
  integrationLogs: IntegrationLog[];
  pagination: IntegrationLogPagination | null;
  selectedIntegrationLog: IntegrationLog | null;
  loading: boolean;
  error: string | null;
}

export type IntegrationSource = 
  | 'principal_integration'
  | 'erp_sync'
  | 'payment_gateway'
  | 'shipping_api'
  | 'warehouse_system'
  | 'crm_integration';

export type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type DocumentType = 
  | 'Quotation'
  | 'Sales Order'
  | 'Invoice'
  | 'Return Request'
  | 'Payment'
  | 'Shipment'
  | 'Customer';