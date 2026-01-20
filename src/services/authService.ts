// services/authService.ts
import { api } from '../lib/axios';
import type { 
  LoginRequest, 
  LoginResponse, 
  LoginApiResponse,
  RegisterRequest, 
  RegisterResponse 
} from '../types/auth';

export const authService = {
  register: async (userData: RegisterRequest): Promise<RegisterResponse> => {
    const { data } = await api.post<RegisterResponse>('/api/v1/auth/register', userData);
    return data;    
  },

  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    // Type response dengan wrapper lengkap
    const { data } = await api.post<LoginApiResponse>('/api/v1/auth/login', credentials);
    
    // Return hanya data.data (UserData)
    return data.data; // ✅ Ini yang penting
  },

  logout: async (): Promise<void> => {
    await api.post('/api/v1/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  refreshToken: async (): Promise<{ token: string }> => {
    const { data } = await api.post('/api/v1/auth/refresh');
    return data;
  },
};