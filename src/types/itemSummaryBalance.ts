// types/itemSummaryBalance.ts

export interface ItemSummaryBalance {
  id?: number;
  name: string;
  warehouse_ref: string;
  item_ref: string;
  reserved_qty: number;
  actual_qty: number;
  ordered_qty: number;
  requested_qty: number;
  planned_qty: number;
  projected_qty: number;
  uom_ref: string;
  valuation_rate: number;
  stock_total_value: number;
  created_at?: string;
  updated_at?: string;
}

export interface ItemSummaryBalancePagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchItemSummaryBalanceParams {
  page?: number;
  limit?: number;
  name?: string;
  warehouse_ref?: string;
  item_ref?: string;
  uom_ref?: string;
  has_stock?: boolean;
  min_actual_qty?: number;
  max_actual_qty?: number;
}

export interface ItemSummaryBalanceResponse {
  code: number;
  data: ItemSummaryBalance[];
  message: string;
  pagination: ItemSummaryBalancePagination;
  status: string;
}

export interface ItemSummaryBalanceDetailResponse {
  code: number;
  status: string;
  message: string;
  data: ItemSummaryBalance;
}

export interface ItemSummaryBalanceState {
  itemSummaryBalances: ItemSummaryBalance[];
  pagination: ItemSummaryBalancePagination | null;
  selectedItemSummaryBalance: ItemSummaryBalance | null;
  loading: boolean;
  error: string | null;
}

export interface ItemSummaryBalanceRequest {
  name: string;
  warehouse_ref: string;
  item_ref: string;
  reserved_qty: number;
  actual_qty: number;
  ordered_qty: number;
  requested_qty: number;
  planned_qty: number;
  projected_qty: number;
  uom_ref: string;
  valuation_rate: number;
  stock_total_value: number;
}