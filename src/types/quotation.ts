// types/quotation.ts - UPDATED VERSION

export interface QuotationItem {
  id?: number;
  name?: string;
  item_ref?: string;
  item_code: string;
  item_name: string;
  item_group: string;
  quantity: number;
  uom: string;
  price_list_rate: number;
  price_before_discount: number;
  price_after_discount: number;
  amount: number;
  amount_before_discount: number;
  amount_after_discount: number;
  margin_type: string;
  discount_percentage: number;
  docstatus_id: number;
  discount_amount: number;
  is_free_item: number;
  weight_per_unit: number;
  weight_uom: string;
  available_quantity: number;
  item_reason: string | null;
  allocated_qty: number;
  item_hash_reference: string;
  qty_lvl_3: number;
  uom_lvl_3: string | null;
  conv_lvl_3: number;
  qty_lvl_2: number;
  uom_lvl_2: string | null;
  conv_lvl_2: number;
  qty_lvl_1: number;
  uom_lvl_1: string;
  conv_lvl_1: number;
  uom_and_conversion: string;
  total_discount_amount: number;
    promo_sync_status: string;
  promotion_results: string;
  
}

export interface QuotationPromotion {
  id?: number;
  name: string;
  promotional_scheme: string;
  promotion_expense_account: string;
  applied_on: string;
  item_code: string;
  item_group: string;
  applicable_for: string;
  customer?: string | null;
  customer_name?: string | null;
  customer_group: string;
  territory: string;
  price_or_product_discount: string;
  same_item: number;
  free_item?: string | null;
  currency: string;
  priority: string;
  min_qty: number;
  max_qty: number;
  uom: string;
  min_amount: number;
  max_amount: number;
  compare_with_total_qty: number;
  allow_multiplication_for_price_discount: number;
  allow_multiplication_for_product_discount: number;
  calculate_on_previous_row: number;
  multiple_of_qty: number;
  multiple_of_uom: string;
  rate_or_discount: string;
  rate: number;
  discount_percentage: number;
  discount_amount: number;
  quotation_item: string;
  free_qty: number;
  free_item_uom?: string | null;
  is_auto_filled: number;
  is_recursive: number;
  recurse_for: number;
  is_bundle_promotion: number;
}

export interface Quotation {
  id: number;
  name: string;
  docstatus_id?: number;
  customer_code?: string; // Keep for backward compatibility
  customer_ref: string;
  customer_name: string;
  transaction_date: string;
  valid_till: string;
  branch_ref?: string;        // ADDED
  branch_name?: string;
  branch_code: string;
  division_ref?: string;      // ADDED
  division_name?: string;
  division_code: string;
  branch_and_division_code: string;
  branch_warehouse: string;
  sales_person_ref?: string;  // ADDED
  sales_person_code?: string;
  customer_po_number?: string;
  sfa_reference_number?: string;
  price_list_ref?: string;    // ADDED
  price_list_code?: string;
  total_quantity: number;
  total: number;
  sales_taxes_and_charges_ref?: string;
  sales_taxes_and_charges_code?: string;
  sales_taxes_and_charges_rate: number;
  total_taxes_and_charges: number;
  apply_additional_discount_on?: string;
  discount_percentage: number;
  discount_amount: number;
  total_amount_after_discount: number;
  grand_total: number;
  grand_total_after_discount: number;
  address_ref?: string;
  address_code?: string;
  pjp_id?: number;
  is_promotion_calculated_manually: number;
  sync_status: string;
  stock_status: string;
  sales_order_id?: number | null;
  sales_order_status?: string | null;
  customer_service_level: number;
  created_at?: string;
  updated_at?: string;
  items: QuotationItem[] | null;
  promotions: QuotationPromotion[] | null;
  sales_person_name: string;
}

export interface QuotationPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchQuotationParams {
  page?: number;
  limit?: number;
  from_date?: string;
  to_date?: string;
  name?: string;
  branch_ref?: string;
  customer_ref?: string;
  division_ref?: string;
  docstatus_id?: number;
  sort_by?: string;
  sort_dir?: 'asc' | 'desc';
  sales_person_ref?: string;
  stock_status?: string;
  sales_order_id?: string;
  sync_status?: string;
  sales_order_status?: string;
  grand_total?: number;
  grand_total_gt?: number;
  grand_total_lt?: number;
  grand_total_gte?: number;
  grand_total_lte?: number;
  grand_total_min?: number;
  grand_total_max?: number;
  promo_sync_status?: string;
  
  // Allow dynamic keys for advanced filters
  [key: string]: any;
}

export interface QuotationResponse {
  code: number;
  data: Quotation[];
  message: string;
  pagination: QuotationPagination;
  status: string;
}

export interface QuotationDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Quotation;
}

export interface QuotationState {
  quotations: Quotation[];
  pagination: QuotationPagination | null;
  selectedQuotation: Quotation | null;
  loading: boolean;
  error: string | null;
}

export interface QuotationRequest {
  id: number;
  name: string;
  docstatus_id?: number;
  customer_ref: string;
  customer_name: string;
  transaction_date: string;
  valid_till: string;
  branch_ref?: string;        // ADDED
  branch_name?: string;
  branch_code: string;
  division_ref?: string;      // ADDED
  division_name?: string;
  division_code: string;
  branch_and_division_code: string;
  branch_warehouse: string;
  sales_person_ref?: string;  // ADDED
  sales_person_code?: string;
  customer_po_number?: string;
  sfa_reference_number?: string;
  price_list_ref?: string;    // ADDED
  price_list_code?: string;
  total_quantity: number;
  total: number;
  sales_taxes_and_charges_ref?: string;
  sales_taxes_and_charges_code?: string;
  sales_taxes_and_charges_rate?: number;
  total_taxes_and_charges?: number;
  apply_additional_discount_on?: string;
  discount_percentage?: number;
  discount_amount?: number;
  total_amount_after_discount?: number;
  grand_total: number;
  grand_total_after_discount?: number;
  address_ref?: string;
  address_code?: string;
  pjp_id?: number;
  is_promotion_calculated_manually?: number;
  sync_status?: string;
  stock_status?: string;
  sales_order_id?: number | null;
  sales_order_status?: string | null;
  customer_service_level?: number;
  items?: QuotationItem[];
  promotions?: QuotationPromotion[];
  price_list_rate?: number;
  sales_order_progress: string;
  promo_sync_status: string;
  promotion_results: string;
  
}