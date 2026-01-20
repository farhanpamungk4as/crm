// types/pjpCall.ts

export interface PJPCall {
  id?: number;
  permanent_journey_plan_id: number;
  permanent_journey_plan_stop_id: number;
  customer_ref: string;
  customer_name: string;
  branch_ref: string;
  sales_ref?: string;
  sales_person?: string;
  last_visit?: string;
  check_in_time: string;
  check_out_time: string;
  is_quotation_created: boolean;
  quotation_id: number | null;
  no_order_reason?: string | null;
  no_collection_reason?: string | null;
  no_order_evidence?: string | null;
  no_collection_evidence?: string | null;
  remark: string;
  latitude?: string;
  longitude?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PJPCallPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchPJPCallParams {
  page?: number;
  limit?: number;
  branch_ref?: string;
  customer_ref?: string;
  permanent_journey_plan_id?: number;
  permanent_journey_plan_stop_id?: number;
  is_quotation_created?: boolean;
  check_in_date_from?: string;
  check_in_date_to?: string;
}

export interface PJPCallResponse {
  code: number;
  data: PJPCall[];
  message: string;
  pagination: PJPCallPagination;
  status: string;
}

export interface PJPCallDetailResponse {
  code: number;
  status: string;
  message: string;
  data: PJPCall;
}

export interface PJPCallState {
  pjpCalls: PJPCall[];
  pagination: PJPCallPagination | null;
  selectedPJPCall: PJPCall | null;
  loading: boolean;
  error: string | null;
}

export interface PJPCallRequest {
  permanent_journey_plan_id: number;
  permanent_journey_plan_stop_id: number;
  customer_ref: string;
  customer_name: string;
  branch_ref: string;
  sales_ref?: string;
  sales_person?: string;
  last_visit?: string;
  check_in_time: string;
  check_out_time: string;
  is_quotation_created: boolean;
  quotation_id?: number | null;
  no_order_reason?: string | null;
  no_collection_reason?: string | null;
  no_order_evidence?: string | null;
  no_collection_evidence?: string | null;
  remark: string;
  latitude?: string;
  longitude?: string;
}