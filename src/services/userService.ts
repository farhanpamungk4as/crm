// services/userService.ts

import { api } from '../lib/axios';
import type {
  User,
  UserResponse,
  UserDetailResponse,
  UserRequest,
  FetchUserParams,
} from '../types/user';

export const userService = {
  // 🔹 Get all Users (with optional pagination and filters)
  getAll: async (params?: FetchUserParams): Promise<UserResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.regional) queryParams.append('regional', params.regional);
    if (params?.email) queryParams.append('email', params.email);
    if (params?.username) queryParams.append('username', params.username);
    if (params?.role_name) queryParams.append('role_name', params.role_name);
    if (params?.user_type) queryParams.append('user_type', params.user_type);
    if (params?.active !== undefined)
      queryParams.append('active', params.active.toString());
    if (params?.enabled !== undefined)
      queryParams.append('enabled', params.enabled.toString());

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/users?${queryString}` : '/api/v1/users';

    const response = await api.get<UserResponse>(url);
    return response.data;
  },

  // 🔹 Get User detail by ID
  getById: async (name: string): Promise<User> => {
    const { data } = await api.get<UserDetailResponse>(`/api/v1/users/${name}`);
    return data.data;
  },

  // 🔹 Create new User
  create: async (payload: Partial<UserRequest>): Promise<User> => {
    const { data } = await api.post<{
      code: number;
      data: User;
      message: string;
      status: string;
    }>('/api/v1/users', payload);
    return data.data;
  },

  // 🔹 Update User by ID
  update: async (name: string, payload: Partial<User>): Promise<User> => {
    const { data } = await api.put<{
      code: number;
      data: User;
      message: string;
      status: string;
    }>(`/api/v1/users/${name}`, payload);
    return data.data;
  },

  // 🔹 Delete User by ID
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/users/${name}`);
  },
};