// services/userPermissionService.ts

import { api } from '../lib/axios';
import type {
  UserPermission,
  UserPermissionResponse,
  UserPermissionDetailResponse,
  UserPermissionRequest,
  FetchUserPermissionParams,
} from '../types/userPermission';

export const userPermissionService = {
  // 🔹 Get all User Permissions (with optional pagination and filters)
  getAll: async (params?: FetchUserPermissionParams): Promise<UserPermissionResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.user_ref) queryParams.append('user_ref', params.user_ref);
    if (params?.user_code) queryParams.append('user_code', params.user_code);
    if (params?.allow) queryParams.append('allow', params.allow);
    if (params?.for_value) queryParams.append('for_value', params.for_value);
    if (params?.is_default !== undefined)
      queryParams.append('is_default', params.is_default.toString());
    if (params?.apply_to_all_doctypes !== undefined)
      queryParams.append('apply_to_all_doctypes', params.apply_to_all_doctypes.toString());

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/user-permissions?${queryString}`
      : '/api/v1/user-permissions';

    const response = await api.get<UserPermissionResponse>(url);
    return response.data;
  },

  // 🔹 Get User Permission detail by name
  getByName: async (user_ref: string): Promise<UserPermission> => {
    console.log('='.repeat(50));
    console.log('🔍 Service START: getByName');
    console.log('='.repeat(50));
    console.log('📧 user_ref received:', user_ref);
    
    // ✅ URL is already encoded from thunk, but double-encode is safe
    const url = `/api/v1/user-permissions/user/${user_ref}`;
    console.log('🌐 Request URL:', url);
    
    try {
      const response = await api.get<UserPermissionDetailResponse>(url);
      
      console.log('✅ API Response received');
      console.log('📦 Full response:', response);
      console.log('📦 response.data:', response.data);
      console.log('📦 response.data.data:', response.data.data);
      console.log('🔑 response.data keys:', Object.keys(response.data || {}));
      
      // ✅ Validation
      if (!response.data) {
        console.error('❌ response.data is empty!');
        throw new Error('No data received from server');
      }
      
      if (!response.data.data) {
        console.error('❌ response.data.data is empty!');
        console.error('📦 Received structure:', JSON.stringify(response.data, null, 2));
        throw new Error('Invalid response structure: missing "data" field');
      }
      
      console.log('✅ Returning user permission object:', response.data.data);
      console.log('='.repeat(50));
      
      return response.data.data;
      
    } catch (error: any) {
      console.log('='.repeat(50));
      console.error('❌ Service ERROR: getByName');
      console.error('💥 Error:', error);
      console.error('💥 Error response:', error.response);
      console.error('💥 Error data:', error.response?.data);
      console.error('💥 Error status:', error.response?.status);
      console.log('='.repeat(50));
      
      throw error;
    }
  },

  // 🔹 Create new User Permission
  create: async (payload: Partial<UserPermissionRequest>): Promise<UserPermission> => {
    const { data } = await api.post<{
      code: number;
      data: UserPermission;
      message: string;
      status: string;
    }>('/api/v1/user-permissions', payload);
    return data.data;
  },

  // 🔹 Update User Permission by name
  update: async (name: string, payload: Partial<UserPermissionRequest>): Promise<UserPermission> => {
    const { data } = await api.put<{
      code: number;
      data: UserPermission;
      message: string;
      status: string;
    }>(`/api/v1/user-permissions/${name}`, payload);
    return data.data;
  },

  // 🔹 Delete User Permission by name
  delete: async (name: string): Promise<void> => {
    await api.delete(`/api/v1/user-permissions/${name}`);
  },
};