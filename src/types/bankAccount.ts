// types/bankAccount.ts

export interface BankAccount {
  name: string;
  account_name: string;
  bank_code: string;
  branch_code: string;
  account_number: string;
  company: string;
  is_company_account: boolean;
  is_default_account: boolean;
  description: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
}

export interface BankAccountPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface BankAccountResponse {
  code: number;
  data: BankAccount[];
  message: string;
  pagination: BankAccountPagination;
  status: string;
}

export interface BankAccountDetailResponse {
  code: number;
  status: string;
  message: string;
  data: BankAccount;
}

export interface BankAccountState {
  bankAccounts: BankAccount[];
  pagination: BankAccountPagination | null;
  selectedBankAccount: BankAccount | null;
  loading: boolean;
  error: string | null;
}

export interface FetchBankAccountsParams {
  page?: number;
  limit?: number;
  name?: string;
}

export interface BankAccountRequest {
  name: string;
  account_name: string;
  bank_code?: string;
  branch_code: string;
  account_number?: string;
  company: string;
  is_company_account?: boolean;
  is_default_account?: boolean;
  description?: string;
}

export interface BankAccountErrorResponse {
  code?: number;
  status?: string;
  message?: string;
  error?: string;
}