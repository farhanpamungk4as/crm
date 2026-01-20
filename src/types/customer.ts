// types/customer.ts

export interface CustomerDivision {
  division_ref: string;
  division_channel_ref: string;
  segment_ref: string;
  price_list_ref: string;
  sales_person_ref: string;
  sequence: number;
  is_monday: boolean;
  is_tuesday: boolean;
  is_wednesday: boolean;
  is_thursday: boolean;
  is_friday: boolean;
  is_saturday: boolean;
  is_sunday: boolean;
}

export interface Customer {
  credit_limit: number;
  longitude: string;
  latitude: string;
  name: string;
  customer: string;
  customer_type: string;
  customer_group_ref: string;
  territory_ref: string;
  allow_payment_to_collector: number;
  address_ref: string;
  address_name: string;
  nik: string;
  npwp: string;
  npwp_name: string;
  npwp_address: string;
  customer_pkp: number;
  allow_return_on_customer: number;
  store_owner: string;
  need_invoice_exchange: number;
  default_payment_terms_template: string;
  branch_code: string;
  is_frozen: number;
  disabled: number;
  customer_main_channel: string;
  allow_order_without_pjp: number;
  is_blocked: number;
  is_pending_goods_receipt: number;
  created_at: string;
  updated_at: string;
  divisions: any | null;
  finances: any | null;
  customer_service_level: number
}

export interface CustomerPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchCustomerParams {
  page?: number;
  limit?: number;
  name?: string;
}

export interface CustomerResponse {
  code: number;
  data: Customer[];
  message: string;
  pagination: CustomerPagination;
  status: string;
}

export interface CustomerDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Customer;
}

export interface CustomerState {
  customers: Customer[];
  pagination: CustomerPagination | null;
  selectedCustomer: Customer | null;
  loading: boolean;
  error: string | null;
}

export interface CustomerRequest {
  name?: string;
  customer: string;
  customer_type: string;
  customer_main_channel: string;
  customer_group_ref: string;
  territory_ref: string;
  branch_ref?: string;
  contact?: string;
  address_name: string;
  customer_divisions?: CustomerDivision[];
  allow_payment_to_collector?: number;
  address_ref?: string;
  nik?: string;
  npwp?: string;
  npwp_name?: string;
  npwp_address?: string;
  customer_pkp?: number;
  allow_return_on_customer?: number;
  store_owner?: string;
  need_invoice_exchange?: number;
  default_payment_terms_template?: string;
  branch_code?: string;
  is_frozen?: number;
  disabled?: number;
  allow_order_without_pjp?: number;
  is_blocked?: number;
  is_pending_goods_receipt?: number;
  customer_service_level?: number;
}