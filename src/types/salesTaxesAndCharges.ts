// types/salesTaxesAndCharges.ts

export interface SalesTaxesAndCharges {
  id?: number;
  name: string;
  title: string;
  default: number;
  disable: number;
  company: string;
  company_abbreviation: string;
  rate: number;
  created_at: string;
  updated_at: string;
}

export interface SalesTaxesAndChargesPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchSalesTaxesAndChargesParams {
  page?: number;
  limit?: number;
  name?: string;
  company?: string;
}

export interface SalesTaxesAndChargesResponse {
  code: number;
  data: SalesTaxesAndCharges[];
  message: string;
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  status: string;
}

export interface SalesTaxesAndChargesDetailResponse {
  code: number;
  status: string;
  message: string;
  data: SalesTaxesAndCharges;
}

export interface SalesTaxesAndChargesState {
  salesTaxesAndCharges: SalesTaxesAndCharges[];
  pagination: SalesTaxesAndChargesPagination | null;
  selectedSalesTaxesAndCharges: SalesTaxesAndCharges | null;
  loading: boolean;
  error: string | null;
}

export interface SalesTaxesAndChargesRequest {
  name: string;
  title: string;
  default?: number;
  disable?: number;
  company: string;
  company_abbreviation: string;
  rate: number;
  created_at?: string;
  updated_at?: string;
}