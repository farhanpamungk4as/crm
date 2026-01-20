// types/bank.ts

export interface Bank {
  name: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
}

export interface BankPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface BankResponse {
  code: number;
  data: Bank[];
  message: string;
  pagination: BankPagination;
  status: string;
}

export interface BankDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Bank;
}

export interface BankState {
  banks: Bank[];
  pagination: BankPagination | null;
  selectedBank: Bank | null;
  loading: boolean;
  error: string | null;
}

export interface FetchBanksParams {
  page?: number;
  limit?: number;
  name?: string;
}

export interface BankRequest {
  name: string;
}

export interface BankErrorResponse {
  code?: number;
  status?: string;
  message?: string;
  error?: string;
}