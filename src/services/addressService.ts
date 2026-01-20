// services/addressService.ts

import { api } from '../lib/axios';
import type {
  Address,
  AddressResponse,
  AddressDetailResponse,
  AddressRequest,
  FetchAddressParams,
} from '../types/address';

export const addressService = {
  // 🔹 Get all Addresses (with optional pagination and filters)
  getAll: async (params?: FetchAddressParams): Promise<AddressResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.address_type) queryParams.append('address_type', params.address_type);
    if (params?.city) queryParams.append('city', params.city);
    if (params?.state) queryParams.append('state', params.state);
    if (params?.country) queryParams.append('country', params.country);
    if (params?.is_primary_address !== undefined)
      queryParams.append('is_primary_address', params.is_primary_address.toString());
    if (params?.is_shipping_address !== undefined)
      queryParams.append('is_shipping_address', params.is_shipping_address.toString());
    if (params?.disabled !== undefined)
      queryParams.append('disabled', params.disabled.toString());

    const queryString = queryParams.toString();
    const url = queryString ? `/api/v1/addresses?${queryString}` : '/api/v1/addresses';

    const response = await api.get<AddressResponse>(url);
    return response.data;
  },

  // 🔹 Get Address detail by ID
  getById: async (id: string): Promise<Address> => {
    const { data } = await api.get<AddressDetailResponse>(`/api/v1/addresses/${id}`);
    return data.data;
  },

  // 🔹 Create new Address
  create: async (payload: Partial<AddressRequest>): Promise<Address> => {
    const { data } = await api.post<{
      code: number;
      data: Address;
      message: string;
      status: string;
    }>('/api/v1/addresses', payload);
    return data.data;
  },

  // 🔹 Update Address by ID
  update: async (id: string, payload: Partial<Address>): Promise<Address> => {
    const { data } = await api.put<{
      code: number;
      data: Address;
      message: string;
      status: string;
    }>(`/api/v1/addresses/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete Address by ID
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/addresses/${id}`);
  },
};