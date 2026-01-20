// types/stockTake.ts

export interface StockTakeDetail {
  id?: number;
  item_ref: string;
  item_name?: string;
  uom: string;
  system_qty?: number;
  physical_count: number;
  variance_qty?: number;
  remarks?: string;
}

export interface StockTake {
  id?: number;
  name: string;
  division_ref?: string;
  warehouse: string;
  transaction_date: string;
  status: string;
  remarks?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
  total_items: number;
  total_system_qty: number;
  total_physical_qty: number;
  total_variance_qty: number;
  details: StockTakeDetail[] | null;
}

export interface StockTakePagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchStockTakeParams {
  page?: number;
  limit?: number;
  name?: string;
  division_ref?: string;
  warehouse?: string;
  from_date?: string;
  to_date?: string;
  status?: string;
}

export interface StockTakeResponse {
  code: number;
  data: StockTake[];
  message: string;
  pagination: StockTakePagination;
  status: string;
}

export interface StockTakeDetailResponse {
  code: number;
  status: string;
  message: string;
  data: StockTake;
}

export interface StockTakeState {
  stockTakes: StockTake[];
  pagination: StockTakePagination | null;
  selectedStockTake: StockTake | null;
  loading: boolean;
  error: string | null;
}

export interface StockTakeRequest {
  name: string;
  division_ref?: string;
  warehouse: string;
  transaction_date: string;
  remarks?: string;
  details?: StockTakeDetail[];
}