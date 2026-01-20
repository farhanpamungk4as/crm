// types/user.ts

export interface User {
  id?: number;
  name: string;
  enabled: number;
  email: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  full_name: string;
  username: string;
  user_image?: string;
  role_ref?: string;
  role_name: string;
  api_key?: string;
  api_secret?: string;
  last_active?: string;
  user_type: string;
  active: number;
  created_at?: string;
  updated_at?: string;
}

export interface UserPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchUserParams {
  page?: number;
  limit?: number;
  name?: string;
  regional?: string;
  email?: string;
  username?: string;
  role_name?: string;
  user_type?: string;
  active?: number;
  enabled?: number;
}

export interface UserResponse {
  code: number;
  data: User[];
  message: string;
  pagination: UserPagination;
  status: string;
}

export interface UserDetailResponse {
  code: number;
  status: string;
  message: string;
  data: User;
}

export interface UserState {
  users: User[];
  pagination: UserPagination | null;
  selectedUser: User | null;
  loading: boolean;
  error: string | null;
}

export interface UserRequest {
  name: string;
  enabled: number;
  email: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  full_name: string;
  username: string;
  user_image?: string;
  role_ref?: string;
  role_name: string;
  api_key?: string;
  api_secret?: string;
  last_active?: string;
  user_type: string;
  active: number;
}