// services/customerGroupService.ts

import { api } from '../lib/axios';
import type {
  CustomerGroup,
  CustomerGroupResponse,
  CustomerGroupDetailResponse,
  CustomerGroupRequest,
  FetchCustomerGroupParams,
} from '../types/customerGroup';

export const customerGroupService = {
  // 🔹 Get all Customer Groups (with optional pagination and filters)
  getAll: async (params?: FetchCustomerGroupParams): Promise<CustomerGroupResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.parent_customer_group)
      queryParams.append('parent_customer_group', params.parent_customer_group);
    if (params?.customer_group)
      queryParams.append('customer_group', params.customer_group);

    const queryString = queryParams.toString();
    const url = queryString
      ? `/api/v1/customer-groups?${queryString}`
      : '/api/v1/customer-groups';

    const response = await api.get<CustomerGroupResponse>(url);
    return response.data;
  },

  // 🔹 Get Customer Group detail by ID
  getById: async (id: string): Promise<CustomerGroup> => {
    const { data } = await api.get<CustomerGroupDetailResponse>(
      `/api/v1/customer-groups/${id}`
    );
    return data.data;
  },

  // 🔹 Create new Customer Group
  create: async (payload: Partial<CustomerGroupRequest>): Promise<CustomerGroup> => {
    const { data } = await api.post<{
      code: number;
      data: CustomerGroup;
      message: string;
      status: string;
    }>('/api/v1/customer-groups', payload);
    return data.data;
  },

  // 🔹 Update Customer Group by ID
  update: async (id: string, payload: Partial<CustomerGroup>): Promise<CustomerGroup> => {
    const { data } = await api.put<{
      code: number;
      data: CustomerGroup;
      message: string;
      status: string;
    }>(`/api/v1/customer-groups/${id}`, payload);
    return data.data;
  },

  // 🔹 Delete Customer Group by ID
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/customer-groups/${id}`);
  },
};