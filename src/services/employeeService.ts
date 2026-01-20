// services/employeeService.ts

import { api } from '../lib/axios';
import type {
  Employee,
  EmployeeResponse,
  EmployeeDetailResponse,
  EmployeeRequest,
  FetchEmployeeParams,
} from '../types/employee';

export const employeeService = {
  // 🔹 Get all Employees (with optional pagination and filters)
  getAll: async (params?: FetchEmployeeParams): Promise<EmployeeResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.regional) queryParams.append('regional', params.regional);
    if (params?.branch_code) queryParams.append('branch_code', params.branch_code);
    if (params?.department) queryParams.append('department', params.department);
    if (params?.designation) queryParams.append('designation', params.designation);
    if (params?.gender !== undefined)
      queryParams.append('gender', params.gender.toString());
    if (params?.user_code) queryParams.append('user_code', params.user_code);

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/employees?${queryString}` : '/api/v1/employees';

    const response = await api.get<EmployeeResponse>(url);
    return response.data;
  },

  // 🔹 Get Employee detail by ID
  getById: async (id: string): Promise<Employee> => {
    const { data } = await api.get<EmployeeDetailResponse>(`/api/v1/employees/${id}`);
    return data.data;
  },

  // 🔹 Create new Employee
  create: async (payload: Partial<EmployeeRequest>): Promise<Employee> => {
    const { data } = await api.post<{
      code: number;
      data: Employee;
      message: string;
      status: string;
    }>('/api/v1/employees', payload);
    return data.data;
  },

  // 🔹 Update Employee by ID
  update: async (id: string, payload: Partial<Employee>): Promise<Employee> => {
    const { data } = await api.put<{
      code: number;
      data: Employee;
      message: string;
      status: string;
    }>(`/api/v1/employees/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete Employee by ID
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/employees/${id}`);
  },
};