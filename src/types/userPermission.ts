// types/userPermission.ts

export interface UserPermission {
  name: string;
  user_ref?: string;
  user_code?: string;
  allow: string;
  for_value: string;
  is_default: number;
  apply_to_all_doctypes: number;
  applicable_for?: string;
  hide_descendants: number;
  created_at: string;
  updated_at: string;
}

export interface UserPermissionPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchUserPermissionParams {
  page?: number;
  limit?: number;
  name?: string;
  user_ref?: string;
  user_code?: string;
  allow?: string;
  for_value?: string;
  is_default?: number;
  apply_to_all_doctypes?: number;
}

export interface UserPermissionResponse {
  code: number;
  data: UserPermission[];
  message: string;
  pagination: UserPermissionPagination;
  status: string;
}

export interface UserPermissionDetailResponse {
  code: number;
  status: string;
  message: string;
  data: UserPermission;
}

export interface UserPermissionState {
  userPermissions: UserPermission[];
  pagination: UserPermissionPagination | null;
  selectedUserPermission: UserPermission | null;
  loading: boolean;
  error: string | null;
}

export interface UserPermissionRequest {
  user_code: string;
  allow: string;
  for_value: string;
  is_default: number;
  apply_to_all_doctypes: number;
  hide_descendants: number;
  applicable_for: string;
}

export type PermissionType = 
  | 'Territory'
  | 'Customer'
  | 'Branch'
  | 'Warehouse'
  | 'Company'
  | 'Cost Center'
  | 'Item Group';