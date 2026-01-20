import { api } from '../lib/axios';
import type {
  Role,
  RoleResponse,
  RoleDetailResponse,
  RoleRequest,
  FetchRolesParams,
} from '../types/role';

export const roleService = {
  getAll: async (params?: FetchRolesParams): Promise<RoleResponse> => {
      const queryParams = new URLSearchParams();
      
      if (params?.name) {
        queryParams.append('role_name', params.name);
      } 
      const queryString = queryParams.toString();
      const url = queryString ? `/api/v1/roles?${queryString}` : '/api/v1/roles';
      
      const response = await api.get<RoleResponse>(url);
      return response.data;
    },

  getByName: async (name: string): Promise<Role> => {
    const { data } = await api.get<RoleDetailResponse>(`/api/v1/roles/${name}`);
    return data.data;
  },

  create: async (payload: Partial<RoleRequest>): Promise<Role> => {
    const { data } = await api.post<{ code: number; data: Role; message: string; status: string }>(
      '/api/v1/roles',
      payload
    );
    return data.data;
  },

  update: async (name: string, payload: Partial<Role>): Promise<Role> => {
    const { data } = await api.put<{ code: number; data: Role; message: string; status: string }>(
      `/api/v1/roles/${name}`,
      payload
    );
    return data.data;
  },

  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/roles/${name}`);
  },
};
