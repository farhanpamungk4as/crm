// types/salesInvoice.ts

export interface SalesInvoiceItem {
  id?: number;
  name?: string;
  sales_invoice_ref: string;
  item_ref: string;
  item_name: string;
  qty: string | number;
  uom: string;
  rate: number;
  amount: number;
  division_ref: string;
  qty_lvl_3: number;
  conv_lvl_3: number;
  qty_lvl_2: number;
  conv_lvl_2: number;
  qty_lvl_1: number;
  conv_lvl_1: number;
  price_list_rate: number;
  discount_percentage: number;
  discount_amount: number;
  sfa_reference_number: string;
  is_free_item: number;
}

export interface SalesInvoicePjpHistory {
  id?: number;
  name?: string;
  sales_invoice_ref: string;
  date: string;
  pjp_ref: string;
  payment_amount: number;
}

export interface SalesInvoice {
  id?: number;
  name: string;
  customer: string;
  customer_name: string;
  branch: string;
  posting_date: string;
  posting_time: string;
  due_date: string;
  status: string;
  is_return: number;
  total_qty: number;
  total: number;
  taxes_and_charges: string;
  total_advance: number;
  outstanding_amount: number;
  base_total_taxes_and_charges: number;
  discount_amount: number;
  grand_total: number;
  rounding_adjustment: number;
  rounded_total: number;
  created_at: string;
  updated_at: string;
  items: SalesInvoiceItem[] | null;
  pjp_histories: SalesInvoicePjpHistory[] | null;
  delivery_note_reference: string;
}

export interface SalesInvoicePagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchSalesInvoiceParams {
  page?: number;
  limit?: number;
  name?: string;
  customer?: string;
  branch?: string;
  status?: string;
  from_date?: string;
  to_date?: string;
  search?:string;
}

export interface SalesInvoiceResponse {
  code: number;
  data: SalesInvoice[];
  message: string;
  pagination: SalesInvoicePagination;
  status: string;
}

export interface SalesInvoiceDetailResponse {
  code: number;
  status: string;
  message: string;
  data: SalesInvoice;
}

export interface SalesInvoiceState {
  salesInvoices: SalesInvoice[];
  pagination: SalesInvoicePagination | null;
  selectedSalesInvoice: SalesInvoice | null;
  loading: boolean;
  error: string | null;
}

export interface SalesInvoiceRequest {
  name: string;
  customer: string;
  customer_name: string;
  branch: string;
  posting_date: string;
  posting_time: string;
  due_date: string;
  status: string;
  is_return?: number;
  total_qty: number;
  total: number;
  taxes_and_charges: string;
  total_advance?: number;
  outstanding_amount?: number;
  base_total_taxes_and_charges?: number;
  discount_amount?: number;
  grand_total: number;
  rounding_adjustment?: number;
  rounded_total?: number;
  created_at?: string;
  updated_at?: string;
  items?: SalesInvoiceItem[];
  pjp_histories?: SalesInvoicePjpHistory[];
}