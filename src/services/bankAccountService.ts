// services/bankAccountService.ts
import { api } from '../lib/axios';
import type { BankAccount, FetchBankAccountsParams, BankAccountResponse } from '../types/bankAccount';

export const bankAccountService = {
  getAll: async (params?: FetchBankAccountsParams): Promise<BankAccountResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params?.name) {
      queryParams.append('name', params.name);
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.page) {
      queryParams.append('page', params.page.toString());
    }

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/bank-accounts?${queryString}` : '/api/v1/bank-accounts';
    
    const response = await api.get<BankAccountResponse>(url);
    return response.data;
  },

  getByName: async (name: string): Promise<BankAccount> => {
    const { data } = await api.get<{ code: number; data: BankAccount; message: string; status: string }>(
      `/api/v1/bank-accounts/${name}`
    );
    return data.data;
  },

  create: async (payload: Partial<BankAccount>): Promise<BankAccount> => {
    const { data } = await api.post<{ code: number; data: BankAccount; message: string; status: string }>(
      '/api/v1/bank-accounts',
      payload
    );
    return data.data;
  },

  delete: async (name: string): Promise<{ code: number; message: string; status: string }> => {
    const { data } = await api.delete<{ code: number; message: string; status: string }>(
      `/api/v1/bank-accounts/${name}`
    );
    return data;
  },

  update: async (name: string, payload: Partial<BankAccount>): Promise<BankAccount> => {
    const { data } = await api.put<{ code: number; data: BankAccount; message: string; status: string }>(
      `/api/v1/bank-accounts/${name}`,
      payload
    );
    return data.data;
  },
};