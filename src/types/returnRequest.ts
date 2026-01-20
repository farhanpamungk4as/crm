// types/returnRequest.ts

export interface ReturnItem {
  id?: number;
  name?: string; // Ditambahkan dari response
  item_code: string;
  item_name: string;
  item_group?: string; // Dibuat optional karena tidak ada di response
  division?: string; // Ditambahkan dari response

  requested_qty: number;
  approved_qty: number;
  uom: string;

  rate: number;
  price_list_rate: number;
  price_after_discount: number;
  discount_percentage: number;
  discount_amount: number;
  amount?: number; // Dibuat optional karena tidak ada di response

  qty_lvl_1?: number;
  qty_lvl_2?: number;
  qty_lvl_3?: number;

  conv_lvl_1?: number;
  conv_lvl_2?: number;
  conv_lvl_3?: number;

  uom_lvl_1?: string;
  uom_lvl_2?: string | null;
  uom_lvl_3?: string | null;

  uom_and_conversion?: string;
  is_free_item?: number; // 0 or 1

  weight_per_unit?: number;
  weight_uom?: string;

  item_hash_reference?: string;
  
  salesman?: string; // Ditambahkan dari response
}

export interface AppliedPromotion {
  id?: number;
  name: string;
  promotion_name: string;
  promotional_scheme: string;
  
  // Applied On
  applied_on: string; // 'Transaction' | 'Item Code'
  item_ref?: string;
  item_group?: string;
  
  // Discount Type
  price_or_product_discount: string; // 'Price' | 'Product' | 'Price Discount' | 'Product Discount'
  rate_or_discount: string; // 'Discount Percentage' | 'Discount Amount' | 'Rate'
  
  // Quantity & Amount Limits
  min_qty: number;
  max_qty: number;
  uom?: string;
  min_amount: number;
  max_amount: number;
  
  // Discount Values
  rate: number;
  discount_percentage: number;
  discount_amount: number;
  
  // Free Item
  free_qty: number;
  free_item?: string | null;
  free_item_uom?: string | null;
  
  // Multiplier
  multiple_of_qty: number;
  multiple_of_uom: string;
  
  // Priority & Currency
  priority?: string;
  currency?: string;
  
  // Reference to Return Item
  return_item?: string;
  
  // Customer Targeting
  customer?: string | null;
  customer_name?: string | null;
  customer_group?: string;
  territory?: string;
  applicable_for?: string; // 'Customer' | 'Customer Group' | 'Territory'
  
  // Account
  promotion_expense_account?: string;
  
  // Flags (0 or 1)
  same_item: number;
  allow_multiplication_for_price_discount?: number;
  allow_multiplication_for_product_discount?: number;
  calculate_on_previous_row?: number;
  is_auto_filled?: number;
  is_recursive: number;
  is_bundle_promotion: number;
  compare_with_total_qty?: number;
}

export interface ReturnRequest {
  id: number;
  name: string;
  transaction_date: string;
  sfa_reference_number?: string; // Ditambahkan dari response
  
  // Customer
  customer: string;
  customer_name?: string; // Dibuat optional karena tidak ada di response
  
  // Warehouse
  target_warehouse?: string; // Dibuat optional karena tidak ada di response
  
  // Salesman
  salesman?: string; // Dibuat optional karena tidak ada di response
  salesman_name?: string;
  
  // Branch
  branch: string;
  branch_code?: string;
  
  // Division
  division: string;
  
  // Tax & Price List
  sales_tax?: string;
  price_list?: string;
  
  // Totals
  total_quantity: number;
  total_amount: number;
  total_taxes_and_charges?: number; // Dibuat optional karena tidak ada di response
  grand_total: number;
  
  // Status
  workflow_state?: string; // Ditambahkan dari response
  docstatus_id: number;
  approval_level?: number; // Dibuat optional karena tidak ada di response
  max_approval_level?: number; // Dibuat optional karena tidak ada di response
  principal_reference_id?: string; // Ditambahkan dari response
  
  // Timestamps
  created_at?: string; // Dibuat optional karena tidak ada di response
  updated_at?: string; // Dibuat optional karena tidak ada di response
  
  // Related Data
  items?: ReturnItem[]; // Diganti dari return_items menjadi items sesuai response
  promotions?: AppliedPromotion[] | null; // Diganti dari applied_promotions menjadi promotions sesuai response
}

export interface ReturnRequestPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchReturnRequestParams {
  page?: number;
  limit?: number;
  customer?: string;
  salesman?: string;
  branch?: string;
  division?: string;
  transaction_date_from?: string;
  transaction_date_to?: string;
  docstatus_id?: number;
  approval_level?: number;
  name?: string;
}

export interface ReturnRequestResponse {
  code: number;
  data: ReturnRequest[];
  message: string;
  pagination: ReturnRequestPagination;
  status: string;
}

export interface ReturnRequestDetailResponse {
  code: number;
  status: string;
  message: string;
  data: ReturnRequest;
}

export interface ReturnRequestState {
  returnRequests: ReturnRequest[];
  currentReturnRequest: ReturnRequest | null;
  pagination: ReturnRequestPagination | null;
  selectedReturnRequest: ReturnRequest | null;
  loading: boolean;
  error: string | null;
}

export interface ReturnRequestRequest {
  name?: string;
  transaction_date: string;
  customer: string;
  customer_name?: string;
  target_warehouse: string;
  salesman: string;
  branch: string;
  branch_code: string;
  division: string;
  sales_tax: string;
  price_list: string;
  return_items: ReturnItem[];
  applied_promotions: AppliedPromotion[];
  division_code?: string;
  principal_reference_id?: string;
}

export type DocStatus = 0 | 1 | 2; // 0: Draft, 1: Submitted, 2: Cancelled