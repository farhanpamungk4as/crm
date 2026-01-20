// types/branch.ts

export interface BranchDivision {
  name: string;
  branch_ref?: string;
  division_ref: string | null;
  division_status: string | null;
  principal_mapping: string | null;
  principal_standard_warehouse_id?: string | null;
  principal_bad_stock_warehouse_id?: string | null;
  auto_submit_quotation: number;
  margin: number;
  use_local_calculation: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string | null;
  deleted_by: string | null;
}

export interface Branch {
  name: string;
  code: string;
  address_code: string | null;
  phone: string | null;
  regional: string;
  assembly_warehouse: string | null;
  in_transit_warehouse: string | null;
  standard_warehouse: string | null;
  customer_payment_bank_account: string | null;
  customer_giro_bank_account: string | null;
  free_good_warehouse: string | null;
  bad_stock_warehouse: string | null;
  allocation_warehouse: string | null;
  no_pbf: string | null;
  no_cdob: string | null;
  no_sipa: string | null;
  pharmacist_name: string | null;
  use_principal_calculation: number;
  apply_calculation_queue: string | null;
  divisions: BranchDivision[];
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string | null;
  deleted_by: string;
}

export interface AddBranch {
  name: string;
  code: string;
  address_code: string | null;
  phone: string | null;
  regional: string;
  assembly_warehouse: string | null;
  in_transit_warehouse: string | null;
  standard_warehouse: string | null;
  customer_payment_bank_account: string | null;
  customer_giro_bank_account: string | null;
  free_good_warehouse: string | null;
  bad_stock_warehouse: string | null;
  allocation_warehouse: string | null;
  no_pbf: string | null;
  no_cdob: string | null;
  no_sipa: string | null;
  pharmacist_name: string | null;
  use_principal_calculation: number;
  apply_calculation_queue: string | null;
  divisions: BranchDivision[];
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string | null;
  deleted_by: string;
}

export interface AddBranchDivision {
  division: string;
  branch_ref?: string;
  division_status: string | null;
  principle_mapping: string | null;
  principal_standard_warehouse_id?: string | null;
  principal_bad_stock_warehouse_id?: string | null;
  auto_submit_quotation: number;
  margin: number;
  use_local_calculation: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string | null;
  deleted_by: string | null;
}

export interface BranchPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface BranchResponse {
  code: number;
  data: Branch[];
  message: string;
  pagination: BranchPagination;
  status: string;
}

// Untuk response detail by ID (karena tidak ada pagination & data-nya 1 objek)
export interface BranchDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Branch;
}

export interface BranchState {
  branches: Branch[];
  pagination: BranchPagination | null;
  selectedBranch: Branch | null;
  loading: boolean;
  error: string | null;
}

export interface FetchBranchesParams {
  page?: number;
  limit?: number;
  name?: string;
  code?: string;
}

// Untuk future use ketika ada create/update
export interface BranchRequest {
  name: string;
  code: string;
  address_code?: string;
  phone?: string;
  regional: string;
  assembly_warehouse?: string;
  in_transit_warehouse?: string;
  standard_warehouse?: string;
  customer_payment_bank_account?: string;
  customer_giro_bank_account?: string;
  free_good_warehouse?: string;
  bad_stock_warehouse?: string;
  allocation_warehouse?: string;
  no_pbf?: string;
  no_cdob?: string;
  no_sipa?: string;
  pharmacist_name?: string;
  use_principal_calculation?: number;
  apply_calculation_queue?: string;
  branch_division?: BranchDivision[];
}

export interface BranchErrorResponse {
  code?: number;
  status?: string;
  message?: string;
  error?: string;
}