import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import type { LoginRequest, RegisterRequest } from '../types/auth';
import { AxiosError } from 'axios';

export const useLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: (data) => {
      // Simpan token ke localStorage
      localStorage.setItem('token', data.token);
      
      // Simpan user data ke localStorage
      localStorage.setItem('user', JSON.stringify(data));
      
      // Redirect ke dashboard
      navigate('/dashboard');
    },
    onError: (error: AxiosError<any>) => {
      console.error('Login failed:', error);
      // Error akan di-handle di component
    },
  });
};

export const useRegister = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (userData: RegisterRequest) => authService.register(userData),
    onSuccess: (data) => {
      console.log('Registration successful:', data);
      
      // Redirect ke login page setelah berhasil register

    },
    onError: (error: AxiosError<any>) => {
      console.error('Registration failed:', error);
      // Error akan di-handle di component
    },
  });
};