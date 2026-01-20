// types/pjp.ts

export interface CustomerStop {
  id?: number;
  name?: string;
  pjp_ref: string;
  customer_ref: string;
  customer_name: string;
  division_ref: string;
  branch_ref: string;
  address_ref: string;
  credit_limit: number;
  longitude: string;
  latitude: string;
  sales_invoice_ref: string;
  posting_date: string;
  invoice_amount: number;
  due_date: string;
  description: string;
  delivery_note_id: string;
  remark: string;
  outstanding_amount: number;
}

export interface PJP {
  id: number;
  name: string;
  salesman_ref: string;
  salesman_name: string;
  branch_ref: string;
  branch_name: string;
  branch_code: string;
  date: string;
  type: string;
  appending_status: string;
  created_at: string;
  updated_at: string;
  customer_stop: CustomerStop[] | null;
  docstatus:number
}

export interface PJPPagination {
  limit: number;
  offset: number;
  total: number;
  total_pages: number;
}

export interface FetchPJPParams {
  offset?:number
  page?: number;
  limit?: number;
  name?: string;
  from_date?: string;
  to_date?: string;
  branch_ref?: string;
  customer_ref?: string;
  division_ref?: string;
  salesman_ref?: string;
  type?: string;
  appending_status?: string;
  docstatus?: number;
}

export interface PJPResponse {
  code: number;
  data: PJP[];
  message: string;
  pagination: PJPPagination;
  status: string;
}

export interface PJPDetailResponse {
  code: number;
  status: string;
  message: string;
  data: PJP;
}

export interface PJPState {
  pjps: PJP[];
  pagination: PJPPagination | null;
  selectedPJP: PJP | null;
  loading: boolean;
  error: string | null;
}

export interface PJPRequest {
  name: string;
  salesman_ref: string;
  salesman_name: string;
  branch_ref: string;
  branch_name: string;
  date: string;
  type: string;
  appending_status: string;
  customer_stop?: CustomerStop[];
}