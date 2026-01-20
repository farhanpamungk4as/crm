// types/employee.ts

export interface Employee {
  id?: number;
  name: string;
  user_code: string;
  first_name: string;
  middle_name?: string;
  last_name?: string;
  full_name: string;
  phone?: string;
  gender?: number;
  join_date?: string;
  birth_date?: string;
  address_name?: string;
  branch_code: string;
  branch_name?: string;
  designation?: string;
  department: string;
  sub_department?: string;
  created_at?: string;
  updated_at?: string;
}

export interface EmployeePagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchEmployeeParams {
  page?: number;
  limit?: number;
  name?: string;
  regional?: string;
  branch_code?: string;
  department?: string;
  designation?: string;
  gender?: number;
  user_code?: string;
}

export interface EmployeeResponse {
  code: number;
  data: Employee[];
  message: string;
  pagination: EmployeePagination;
  status: string;
}

export interface EmployeeDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Employee;
}

export interface EmployeeState {
  employees: Employee[];
  pagination: EmployeePagination | null;
  selectedEmployee: Employee | null;
  loading: boolean;
  error: string | null;
}

export interface EmployeeRequest {
  name: string;
  user_code: string;
  first_name: string;
  middle_name?: string;
  last_name?: string;
  full_name: string;
  phone?: string;
  gender?: number;
  join_date?: string;
  birth_date?: string;
  address_name?: string;
  branch_code: string;
  branch_name?: string;
  designation?: string;
  department: string;
  sub_department?: string;
}