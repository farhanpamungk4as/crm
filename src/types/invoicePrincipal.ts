// types/invoicePrincipal.ts

export interface InvoicePrincipalItem {
  id?: number;
  name?: string;
  invoice_principal_ref?: string;
  item_ref: string;
  item_name: string;
  item_description: string;
  item_group: string;
  qty: number;
  uom: string;
  qty_lvl_3: number;
  uom_lvl_3: string;
  conv_lvl_3: number;
  qty_lvl_2: number;
  uom_lvl_2: string;
  conv_lvl_2: number;
  qty_lvl_1: number;
  uom_lvl_1: string;
  conv_lvl_1: number;
  uom_and_conversion: string;
  price_list_rate: number;
  discount_percentage: number;
  discount_amount: number;
  rate: number;
  amount: number;
  is_free_item: number;
  sfa_reference_number: string;
  against_sales_order: string;
  is_matched_with_sales_invoice: number;
}

export interface InvoicePrincipalPromotion {
  id?: number;
  name?: string;
  invoice_principal_ref?: string;
  promotional_scheme: string;
  promotion_expense_account: string;
  applied_on: string;
  item_ref: string;
  price_or_product_discount: string;
  same_item: number;
  currency: string;
  priority: string;
  min_qty: number;
  max_qty: number;
  uom: string;
  min_amount: number;
  max_amount: number;
  multiple_of_qty: number;
  multiple_of_uom: string;
  rate_or_discount: string;
  rate: number;
  discount_percentage: number;
  discount_amount: number;
  quotation_item: string | null;
  free_qty: number;
  free_item_uom: string | null;
}

export interface InvoicePrincipal {
  id: number;
  name: string;
  reference_id_principal_app: string;
  delivery_note_ref: string;
  sales_invoice_ref: string;
  sales_order_ref: string;
  customer_ref: string;
  customer_name: string;
  posting_date: string;
  posting_time: string;
  branch_code: string;
  branch_ref: string;
  division_ref: string;
  gross_total: number;
  total: number;
  total_taxes_and_charges: number;
  grand_total: number;
  is_creating_sales_invoice: number;
  is_synchronizing_to_erp: number;
  is_synchronized_to_erp: number;
  is_reconciliation_in_progress: number;
  sales_invoice_match_status: string;
  created_at: string;
  updated_at: string;
  items: InvoicePrincipalItem[] | null;
  promotions: InvoicePrincipalPromotion[] | null;
}

export interface InvoicePrincipalPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchInvoicePrincipalParams {
  page?: number;
  limit?: number;
  from_date?: string;
  to_date?: string;
  branch_ref?: string;
  customer_ref?: string;
  division_ref?: string;
  name?: string;
}

export interface InvoicePrincipalResponse {
  code: number;
  data: InvoicePrincipal[];
  message: string;
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  status: string;
}

export interface InvoicePrincipalDetailResponse {
  code: number;
  status: string;
  message: string;
  data: InvoicePrincipal;
}

export interface InvoicePrincipalState {
  invoicePrincipals: InvoicePrincipal[];
  pagination: InvoicePrincipalPagination | null;
  selectedInvoicePrincipal: InvoicePrincipal | null;
  loading: boolean;
  error: string | null;
}

export interface InvoicePrincipalRequest {
  name: string;
  reference_id_principal_app: string;
  delivery_note_ref: string;
  sales_invoice_ref: string;
  sales_order_ref: string;
  customer_ref: string;
  customer_name: string;
  posting_date: string;
  posting_time: string;
  branch_code: string;
  branch_ref: string;
  division_ref: string;
  gross_total: number;
  total: number;
  total_taxes_and_charges: number;
  grand_total: number;
  is_creating_sales_invoice?: number;
  is_synchronizing_to_erp?: number;
  is_synchronized_to_erp?: number;
  is_reconciliation_in_progress?: number;
  sales_invoice_match_status?: string;
  items?: InvoicePrincipalItem[];
  promotions?: InvoicePrincipalPromotion[];
}