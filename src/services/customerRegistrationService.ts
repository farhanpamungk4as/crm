// services/customerRegistrationService.ts

import { api } from '../lib/axios';
import type {
  CustomerRegistration,
  CustomerRegistrationResponse,
  CustomerRegistrationDetailResponse,
  CustomerRegistrationRequest,
  FetchCustomerRegistrationParams,
} from '../types/customerRegistration';

export const customerRegistrationService = {
  // 🔹 Get all Customer Registrations (with optional pagination and filters)
  getAll: async (
    params?: FetchCustomerRegistrationParams
  ): Promise<CustomerRegistrationResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.branch_ref) queryParams.append('branch_ref', params.branch_ref);
    if (params?.customer_type) queryParams.append('customer_type', params.customer_type);
    if (params?.customer_group) queryParams.append('customer_group', params.customer_group);
    if (params?.territory) queryParams.append('territory', params.territory);
    if (params?.workflow_state) queryParams.append('workflow_state', params.workflow_state);
    if (params?.registration_date_from)
      queryParams.append('registration_date_from', params.registration_date_from);
    if (params?.registration_date_to)
      queryParams.append('registration_date_to', params.registration_date_to);

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/customer-registrations?${queryString}`
      : '/api/v1/customer-registrations';

    const response = await api.get<CustomerRegistrationResponse>(url);
    return response.data;
  },

  // 🔹 Get Customer Registration detail by ID
  getById: async (id: string): Promise<CustomerRegistration> => {
    const { data } = await api.get<CustomerRegistrationDetailResponse>(
      `/api/v1/customer-registrations/${id}`
    );
    return data.data;
  },

  // 🔹 Create new Customer Registration
  create: async (
    payload: Partial<CustomerRegistrationRequest>
  ): Promise<CustomerRegistration> => {
    const { data } = await api.post<{
      code: number;
      data: CustomerRegistration;
      message: string;
      status: string;
    }>('/api/v1/customer-registrations', payload);
    return data.data;
  },

  // 🔹 Update Customer Registration by ID
  update: async (
    id: string,
    payload: Partial<CustomerRegistration>
  ): Promise<CustomerRegistration> => {
    const { data } = await api.put<{
      code: number;
      data: CustomerRegistration;
      message: string;
      status: string;
    }>(`/api/v1/customer-registrations/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete Customer Registration by ID
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/customer-registrations/${id}`);
  },
  submit: async (id: number): Promise<void> => {
    await api.patch(`/api/v1/customer-registrations/${id}/approve`);
  },
  reject: async (id: number): Promise<void> => {
    await api.patch(`/api/v1/customer-registrations/${id}/reject`);
  }
};