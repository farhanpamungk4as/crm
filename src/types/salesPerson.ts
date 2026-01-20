// types/salesPerson.ts

export interface SalesPersonDivision {
  id?: number;
  name?: string;
  sales_person_ref: string;
  division_ref: string;
  principle_mapping: string;
}

export interface SalesPersonTarget {
  id?: number;
  name?: string;
  sales_person_ref: string;
  item_group?: string;
  fiscal_year: number;
  month: number;
  division_ref: string;
  target_qty: number;
  target_amount: number;
  target_distribution: number;
}

export interface SalesPerson {
  id?: number;
  name: string;
  sales_person: string;
  parent_sales_person: string;
  old_parent: string;
  branch_code: string;
  employee_code: string;
  department: string;
  created_at: string;
  updated_at: string;
  divisions: SalesPersonDivision[] | null;
  target?: SalesPersonTarget[] | null;
}

export interface SalesPersonPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchSalesPersonParams {
  page?: number;
  limit?: number;
  name?: string;
  branch_code?: string;
  department?: string;
  sales_person_ref?: string;
  stock_status?: string;
}

export interface SalesPersonResponse {
  code: number;
  data: SalesPerson[];
  message: string;
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  status: string;
}

export interface SalesPersonDetailResponse {
  code: number;
  status: string;
  message: string;
  data: SalesPerson;
}

export interface SalesPersonState {
  salesPersons: SalesPerson[];
  pagination: SalesPersonPagination | null;
  selectedSalesPerson: SalesPerson | null;
  loading: boolean;
  error: string | null;
}

export interface SalesPersonRequest {
  name: string;
  sales_person: string;
  parent_sales_person: string;
  old_parent: string;
  branch_code: string;
  employee_code: string;
  department: string;
  created_at?: string;
  updated_at?: string;
  divisions?: SalesPersonDivision[];
  target?: SalesPersonTarget[];
}