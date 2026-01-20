// types/role.ts

export interface Role {
  name: string;
  code: string;
  description: string | null;
  level: number;
  is_active: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string | null;
  deleted_by: string;
  role_name: string;
  home_page: string;
  desk_access?: number;
  search_bar?: number;
  notifications?: number;
  two_factor_auth?: number; // 0 = disabled, 1 = optional, 2 = required
  disabled?: number; // 0 = active, 1 = disabled

  
  // Legacy fields (jika masih digunakan di bagian lain, bisa tetap disimpan
}

export interface FetchRolesParams {
  name?: string; 
}

export interface RolePagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface RoleResponse {
  code: number;
  data: Role[];
  message: string;
  pagination: RolePagination;
  status: string;
}

// Detail by ID
export interface RoleDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Role;
}

export interface RoleState {
  roles: Role[];
  selectedRole: Role | null;
  pagination: RolePagination | null;
  loading: boolean;
  error: string | null;
}

export interface FetchRolesParams {
  page?: number;
  limit?: number;
}

export interface RoleRequest {
  name: string;
  role_name: string;
  home_page: string;
  desk_access?: number; // 0 = disabled, 1 = enabled
  search_bar?: number; // 0 = disabled, 1 = enabled
  notifications?: number; // 0 = disabled, 1 = enabled
  two_factor_auth?: number; // 0 = disabled, 1 = optional, 2 = required
  disabled?: number; // 0 = active, 1 = disabled
}

export const TWO_FACTOR_AUTH = {
  DISABLED: 0,
  OPTIONAL: 1,
  REQUIRED: 2,
} as const;

// Constants untuk disabled status
export const ROLE_STATUS = {
  ACTIVE: 0,
  DISABLED: 1,
} as const;

