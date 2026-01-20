// types/auth.ts
export interface LoginRequest {
  username_or_email: string;
  password: string;
}

// Interface untuk data user yang ada di dalam response
export interface UserData {
  user_id: number;
  token: string;
  username: string;
  sales_code: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: string;
  address: string;
  photo: string;
  api_key: string;
  api_secret: string;
  branch: any[];
}

// Interface untuk response lengkap dari API
export interface LoginApiResponse {
  code: number;
  status: string;
  message: string;
  data: UserData;
}

// Type untuk return value authService (hanya data yang dibutuhkan)
export type LoginResponse = UserData;

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  user_type: string;
  role_name: string;
}

export interface RegisterResponse {
  code: number;
  status: string;
  message: string;
  data: {
    email: string;
    full_name: string;
    name: string;
    role_name: string;
    username: string;
  };
}