// types/division.ts

export interface Division {
  name: string;
  company_name: string;
  division_code: string;
  division_name: string | null;
  sub_channel: string | null;
  is_group: number;
  old_parent: string | null;
  parent_division: string | null;
  division_head: string | null;
  recalculate: number;
  revalidate: number;
  principle_has_own_system: number;
  principal_url: string | null;
  grant_type: string | null;
  client_id: string | null;
  client_secret: string | null;
  client_id_scope: string | null;
  login_url: string | null;
  username: string | null;
  password: string | null;
  api_token: string | null;
  validation_type: string | null;
  enable_integration: number;
  sync_quotation_from_ftp: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string | null;
  deleted_by: string;
  channel: string;
  principal_mapping: string;
}

export interface DivisionPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}
export interface FetchDivisionsParams {
  page?: number;
  limit?: number;
  name?: string;
  sub_channel?: string;
  parent_division?: string;
  channel?:string;
  division_head?: string;
}

export interface DivisionResponse {
  code: number;
  data: Division[];
  message: string;
  pagination: DivisionPagination;
  status: string;
}

// Untuk response detail by ID (tanpa pagination)
export interface DivisionDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Division;
}

export interface DivisionState {
  divisions: Division[];
  pagination: DivisionPagination | null;
  selectedDivision: Division | null;
  loading: boolean;
  error: string | null;
}

export interface FetchDivisionsParams {
  page?: number;
  limit?: number;
  name?: string;

}

// Untuk create/update di masa depan
export interface DivisionRequest {
  name: string;
  company_name: string;
  division_code: string;
  division_name?: string;
  sub_channel?: string;
  is_group?: number;
  old_parent?: string;
  parent_division?: string;
  division_head?: string;
  recalculate?: number;
  revalidate?: number;
  principle_has_own_system?: number;
  principal_url?: string;
  grant_type?: string;
  client_id?: string;
  client_secret?: string;
  client_id_scope?: string;
  login_url?: string;
  username?: string;
  password?: string;
  api_token?: string;
  validation_type?: string;
  enable_integration?: number;
  sync_quotation_from_ftp?: number;
}


