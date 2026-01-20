// types/customerRegistration.ts

export interface Division {
  id?: number;
  division_code: string;
  channel_code: string;
  segment_code: string;
  price_list_code: string;
  principal_mapping?: string;
  salesman: string;
  sales_frequency: string;
  division_status?: string;
  principal_end_point?: string;
  external_id?: string;
  send_to_principal: number;
}

export interface Item {
  id?: number;
  name?: string;
  item_code: string;
  item_name: string;
  item_group?: string;
  quantity: number;
  uom: string;
  price_list_rate: number;
  price_before_discount: number;
  price_after_discount: number;
  amount: number;
  amount_before_discount: number;
  amount_after_discount: number;
  margin_type?: string;
  discount_percentage: number;
  discount_amount: number;
  is_free_item: number;
  weight_per_unit: number;
  weight_uom?: string;
  available_quantity: number;
  item_reason?: string;
  allocated_qty: number;
  item_hash_reference?: string;
  qty_lvl_3: number;
  uom_lvl_3: string | null;
  conv_lvl_3: number;
  qty_lvl_2: number;
  uom_lvl_2?: string | null;
  conv_lvl_2: number;
  qty_lvl_1: number;
  uom_lvl_1: string;
  conv_lvl_1: number;
  uom_and_conversion: string;
  total_discount_amount: number;
}

export interface AppliedPromotion {
  name: string;
  promotional_scheme: string;
  promotion_expense_account: string;
  applied_on: string;
  item_code: string;
  item_group: string;
  applicable_for: string;
  customer: string;
  customer_name: string;
  customer_group: string;
  territory: string;
  price_or_product_discount: string;
  same_item: number;
  free_item: string | null;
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
  free_item_uom: string;
  is_auto_filled: number;
  is_recursive: number;
  recurse_for: number;
  is_bundle_promotion: number;
}

export interface Address {
  id?: number;
  address_line_1: string;
  address_line_2: string | null;
  county: string;
  citytown: string;
  set_as_billing_address: number;
  set_as_shipping_address: number;
  set_as_npwp_address: number;
  address_type: string;
  country: string;
  stateprovince: string;
  postal_code: string;
}

export interface Contact {
  id?: number;
  full_name: string;
  phone: string;
  email_address: string;
}

export interface CustomerRegistration {
  id?: number;
  name: string;
  company: string;
  branch_code: string;
  registration_date: string;
  branch_ref?: string;
  branch_name?: string;
  registered_customer_id?: string;
  customer_name: string;
  nik: string;
  customer_pkp: number;
  latitude: string;
  longitude: string;
  customer_type: string;
  customer_group: string;
  territory: string;
  image?: string;
  id_card_image?: string;
  npwp_image?: string;
  npwp_name: string;
  npwp_no: string;
  total_quantity: number;
  total_amount: number;
  sales_tax?: string;
  total_taxes_and_charge: number;
  grand_total: number;
  workflow_state: string;
  customer_main_channel: string;
  docstatus_id?: number;
  approval_level?: number;
  max_approval_level?: number;
  principal_reference_id?: string;
  company_address_tax_id?: string;
  created_at?: string;
  updated_at?: string;
  divisions: Division[] | null;
  items: Item[] | null;
  applied_promotions: AppliedPromotion[] | null;
  addresses: Address[] | null;
  contacts: Contact[] | null;
  quotation_created?: number;
  
}

export interface CustomerRegistrationPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchCustomerRegistrationParams {
  page?: number;
  limit?: number;
  name?: string;
  branch_ref?: string;
  customer_type?: string;
  customer_group?: string;
  territory?: string;
  workflow_state?: string;
  registration_date_from?: string;
  registration_date_to?: string;
}

export interface CustomerRegistrationResponse {
  code: number;
  data: CustomerRegistration[];
  message: string;
  pagination: CustomerRegistrationPagination;
  status: string;
}

export interface CustomerRegistrationDetailResponse {
  code: number;
  status: string;
  message: string;
  data: CustomerRegistration;
}

export interface CustomerRegistrationState {
  customerRegistrations: CustomerRegistration[];
  pagination: CustomerRegistrationPagination | null;
  selectedCustomerRegistration: CustomerRegistration | null;
  loading: boolean;
  error: string | null;
}

export interface CustomerRegistrationRequest {
  name?: string;
  company: string;
  branch_code: string;
  registration_date: string;
  branch_ref?: string;
  branch_name?: string;
  registered_customer_id?: string;
  customer_name: string;
  nik: string;
  customer_pkp: number;
  latitude: string;
  longitude: string;
  customer_type: string;
  customer_group: string;
  territory: string;
  image?: string;
  id_card_image?: string;
  npwp_image?: string;
  npwp_name: string;
  npwp_no: string;
  total_quantity: number;
  total_amount: number;
  sales_tax?: string;
  total_taxes_and_charge: number;
  grand_total: number;
  workflow_state: string;
  customer_main_channel: string;
  docstatus_id?: number;
  principal_reference_id?: string;
  company_address_tax_id?: string;
  divisions?: Division[];
  items?: Item[];
  applied_promotions?: AppliedPromotion[];
  addresses?: Address[];
  contacts?: Contact[];
  quotation_created?: number;
}