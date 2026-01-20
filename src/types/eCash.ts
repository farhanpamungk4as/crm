// types/eCash.ts

export interface ECashPayment {
  id?: number;
  name?: string; // ✅ TAMBAHKAN - ada di API response
  sales_invoice_ref?: string;
  customer_ref?: string; // ✅ TAMBAHKAN - ada di API response
  sales_invoice_code?: string;
  invoice_outstanding_amount?: number;
  payment_amount: number;
  delivery_note_ref?: string;
  delivery_note_code?: string;
  delivery_note_amount?: number;
  mode_of_payment: string;
  bank?: string;
  bank_account?: string;
  payment_reference?: string;
  payment_date: string;
  payment_total_amount?: number; // ✅ TAMBAHKAN - ada di API response
  giro_due_date?: string;
  additional_cost_type?: string; // ✅ TAMBAHKAN - ada di API response
  additional_cost_amount?: number; // ✅ TAMBAHKAN - ada di API response
}

export interface ECashUnpaid {
  id?: number;
  sales_invoice_ref?: string;
  sales_invoice_code?: string;
}

export interface ECashBreakdown {
  id?: number;
  name?: string; // ✅ TAMBAHKAN - ada di API response
  denomination_type: string;
  denomination_value: number;
  declared_qty: number;
  verified_qty?: number; // Jadikan optional karena tidak selalu ada
  is_matched: number;
}

export interface ECash {
  id: number;
  name: string;
  posting_date: string;
  docstatus_id: number;
  branch_code: string;
  branch_ref: string;
  is_created_manually: number;
  collector_ref?: string;
  all_transfer_payment_nominal: number;
  all_giro_payment_nominal: number;
  all_giro_applied_nominal: number;
  all_quantity_matched: number;
  grand_total: number;
  all_cash_applied_nominal: number;
  cash_different_amount: number;
  sync_status: string;
  created_at: string;
  updated_at: string;
  payments: ECashPayment[] | null;
  unpaids: ECashUnpaid[] | null;
  breakdowns: ECashBreakdown[] | null;
}

export interface ECashPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchECashParams {
  page?: number;
  limit?: number;
  from_date?: string;
  to_date?: string;
  name?: string;
  branch_ref?: string;
  collector_ref?: string;
  branch_code?: string;
  docstatus_id?: number;
}

export interface ECashResponse {
  code: number;
  data: ECash[];
  message: string;
  pagination: ECashPagination;
  status: string;
}

export interface ECashDetailResponse {
  code: number;
  status: string;
  message: string;
  data: ECash;
}

export interface ECashState {
  eCashes: ECash[];
  pagination: ECashPagination | null;
  selectedECash: ECash | null;
  loading: boolean;
  error: string | null;
}

export interface ECashRequest {
  name: string;
  branch_code: string;
  collector_ref?: string;
  branch_ref: string;
  posting_date: string;
  docstatus_id: number;
  is_created_manually: number;
  sync_status: string;
  payments?: ECashPayment[];
  unpaids?: ECashUnpaid[];
  breakdowns?: ECashBreakdown[];
  pjp_id?: number;
  pjp_name?: string;
  employee_ref?: string; // ✅ TAMBAHKAN
  employee_name?: string;
  collector_name?: string;
  user_type?: string; // ✅ TAMBAHKAN
}

export interface ECashUpdateRequest {
  id: number;
  name: string;
  posting_date: string;
  docstatus_id: number;
  branch_code: string;
  branch_ref: string;
  is_created_manually: number;
  collector_ref?: string;
  sync_status: string;
  created_at: string;
  updated_at: string;
  payments?: ECashPayment[];
  unpaids?: ECashUnpaid[];
  breakdowns?: ECashBreakdown[];
  pjp_id?: number;
  pjp_name: string;
  employee_ref?: string; // ✅ TAMBAHKAN
  employee_name?: string;
  collector_name?: string;
  user_type?: string; // ✅ TAMBAHKAN
}